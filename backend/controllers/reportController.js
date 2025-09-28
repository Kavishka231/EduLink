import Report from '../models/Report.js';
import Resource from '../models/Resource.js';

// View reported resources (moderator/admin only)
export const getReportedResources = async (req, res) => {
  try {
    if (!req.user.isAdmin && !req.user.isModerator) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    const reports = await Report.find({ resource_id: { $ne: null }, status: 'Pending' }).populate('resource_id');
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};

// Approve/reject reported resource
export const reviewReport = async (req, res) => {
  try {
    if (!req.user.isAdmin && !req.user.isModerator) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    const report = await Report.findById(req.params.reportId);
    if (!report) return res.status(404).json({ error: 'Report not found' });
    report.status = req.body.status; // 'Approved' or 'Rejected'
    await report.save();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update report status' });
  }
};
