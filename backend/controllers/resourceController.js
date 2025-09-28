import Resource from '../models/Resource.js';
import Report from '../models/Report.js';
import Module from '../models/Module.js';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';

// Get all resources with filtering and pagination
export const getResources = async (req, res) => {
  try {
    const { page = 1, limit = 10, module, resourceType, search } = req.query;
    const skip = (page - 1) * limit;

    let filter = { isApproved: true };

    // Filter by module if specified
    if (module) {
      filter.module = module;
    }

    // Filter by resource type if specified
    if (resourceType && resourceType !== 'All Types') {
      filter.resourceType = resourceType;
    }

    // Search functionality
    if (search) {
      filter.$text = { $search: search };
    }

    const resources = await Resource.find(filter)
      .populate('uploaded_by', 'name')
      .populate('module', 'name moduleCode')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Resource.countDocuments(filter);

    res.json({
      resources,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      totalResources: total
    });
  } catch (err) {
    console.error('Failed to fetch resources:', err);
    res.status(500).json({ error: 'Failed to fetch resources' });
  }
};

// Search resources with advanced filtering
export const searchResources = async (req, res) => {
  try {
    const { q, module, type, tags } = req.query;
    let filter = { isApproved: true };

    if (q) {
      filter.$text = { $search: q };
    }

    if (module) {
      filter.module = module;
    }

    if (type) {
      filter.resourceType = type;
    }

    if (tags) {
      filter.tags = { $in: tags.split(',') };
    }

    const resources = await Resource.find(filter)
      .populate('uploaded_by', 'name')
      .populate('module', 'name moduleCode')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(resources);
  } catch (err) {
    console.error('Search failed:', err);
    res.status(500).json({ error: 'Search failed' });
  }
};

// Get resource details by resourceId
export const getResourceById = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.resourceId)
      .populate('uploaded_by', 'name')
      .populate('module', 'name moduleCode');
      
    if (!resource) return res.status(404).json({ error: 'Resource not found' });
    
    // Increment view count only
    resource.viewCount += 1;
    await resource.save();
    
    res.json(resource);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch resource' });
  }
};

// Download resource file
export const downloadResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.resourceId);
    if (!resource) return res.status(404).json({ error: 'Resource not found' });
    // Determine absolute path: if stored path already absolute use as-is else resolve relative to cwd
    let storedPath = resource.fileInfo.filePath;
    let absolutePath = path.isAbsolute(storedPath) ? storedPath : path.join(process.cwd(), storedPath);

    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Increment download count only here
    resource.downloadCount += 1;
    await resource.save();

    res.download(absolutePath, resource.fileInfo.originalName);
  } catch (err) {
    res.status(500).json({ error: 'Failed to download resource' });
  }
};

// Upload new resource (anonymous allowed - security tradeoff)
export const uploadResource = async (req, res) => {
  try {
    console.log('[UPLOAD] Fields:', req.body);
    if (req.file) {
      console.log('[UPLOAD] File:', {
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path
      });
    } else {
      console.log('[UPLOAD] No file received');
    }
    if (!req.file) {
      return res.status(400).json({ error: 'File is required' });
    }

    const { title, description, module, moduleName, uploaderName, resourceType, tags } = req.body;

    // Validate required fields
    if (!title || !description || !resourceType) {
      return res.status(400).json({ error: 'Title, description, and resource type are required' });
    }
    let moduleRef = null;
    if (module) {
      const moduleDoc = await Module.findById(module);
      if (moduleDoc) moduleRef = moduleDoc._id; // ignore invalid module silently
    }

    const resource = new Resource({
      uploaded_by: null,
      uploaderName: uploaderName || 'Anonymous',
      title,
      description,
      module: moduleRef,
      moduleName: !moduleRef ? (moduleName || '') : undefined,
      resourceType,
      fileInfo: {
        originalName: req.file.originalname,
        fileName: req.file.filename,
        filePath: req.file.path,
        fileSize: req.file.size,
        mimeType: req.file.mimetype
      },
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      isApproved: true
    });

    await resource.save();
    
    const populatedResource = await Resource.findById(resource._id)
      .populate('uploaded_by', 'name')
      .populate('module', 'name moduleCode');
    res.setHeader('X-Upload-Debug', 'upload-success');
    res.status(201).json(populatedResource);
  } catch (err) {
    console.error('Failed to upload resource:', err);
    // If this was a multer fileFilter error it comes as plain Error
    if (err instanceof Error && /Invalid file type/.test(err.message)) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Failed to upload resource' });
  }
};

// Update resource (OPEN - no auth)
export const updateResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.resourceId);
    if (!resource) return res.status(404).json({ error: 'Resource not found' });

    const { title, description, tags } = req.body;
    
    if (title) resource.title = title;
    if (description) resource.description = description;
    if (tags) resource.tags = tags.split(',').map(tag => tag.trim());

    await resource.save();
    
    const updatedResource = await Resource.findById(resource._id)
      .populate('uploaded_by', 'name')
      .populate('module', 'name moduleCode');
      
    res.json(updatedResource);
  } catch (err) {
    console.error('Failed to update resource:', err);
    res.status(500).json({ error: 'Failed to update resource' });
  }
};

// Delete resource (OPEN - no auth)
export const deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.resourceId);
    if (!resource) return res.status(404).json({ error: 'Resource not found' });

    // Delete file from filesystem
    if (resource.fileInfo.filePath && fs.existsSync(resource.fileInfo.filePath)) {
      fs.unlinkSync(resource.fileInfo.filePath);
    }

    await resource.deleteOne();
    res.json({ message: 'Resource deleted successfully' });
  } catch (err) {
    console.error('Failed to delete resource:', err);
    res.status(500).json({ error: 'Failed to delete resource' });
  }
};

// Report resource as inappropriate
export const reportResource = async (req, res) => {
  try {
    const { reason } = req.body;
    
    if (!reason) {
      return res.status(400).json({ error: 'Reason is required' });
    }

    const existingReport = await Report.findOne({
      resource_id: req.params.resourceId,
      reported_by: req.user._id
    });

    if (existingReport) {
      return res.status(400).json({ error: 'You have already reported this resource' });
    }

    const report = new Report({
      resource_id: req.params.resourceId,
      reported_by: req.user._id,
      reason,
      status: 'Pending'
    });

    await report.save();
    res.status(201).json({ message: 'Resource reported successfully' });
  } catch (err) {
    console.error('Failed to report resource:', err);
    res.status(500).json({ error: 'Failed to report resource' });
  }
};
