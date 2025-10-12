# Storage Directory

This directory is used to store user-uploaded files for the Task Manager app.

- All files uploaded via the `/api/storage/upload` endpoint are saved here.
- Files are named with a timestamp and their original name to avoid conflicts.
- Files are associated with users in the database (`File` model).
- Do not delete files manually unless you know what you are doing.

**Do not commit uploaded files to version control.**