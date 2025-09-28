# Resource Upload Configuration

This backend now supports configuring a custom absolute directory for uploaded resource files.

## Environment Variable

Set `RESOURCE_UPLOAD_DIR` to an absolute path on your machine where you want files stored.

Windows example:
```
RESOURCE_UPLOAD_DIR=C:/EduLinkUploads/resources
```
Linux/macOS example:
```
RESOURCE_UPLOAD_DIR=/var/lib/edulink/uploads/resources
```

If the variable is NOT set, the application falls back to:
```
<project-root>/public/uploads/resources
```
The directory is created automatically (recursive) on server start when the routes file is imported.

## Stored Paths
`fileInfo.filePath` is now saved as the absolute path actually used (if you provided an absolute directory) so downloads work without reconstructing relative paths.

## Counts
- `viewCount`: incremented each time a resource detail endpoint `GET /api/resources/:id` is called.
- `downloadCount`: incremented only when the download endpoint `GET /api/resources/:id/download` is used.

## Adding Variable
Create or update your `.env` file in the backend folder:
```
RESOURCE_UPLOAD_DIR=C:/MyUploads/edulink
```
Restart the backend server after changes.

## Safety Notice
This setup allows anonymous uploads and writes directly to the configured directory. For production you must:
- Reintroduce authentication & authorization
- Validate file types more strictly (currently limited to common doc types)
- Consider virus/malware scanning
- Serve files via a safe static file service or signed URLs

