# Privacy and security review · 2.0.0

The public application starts with a blank applicant record. The release contains public research, documented estimates, application code and illustrative calculations. No personal workspace, identity document, private correspondence or private original report belongs in this repository. The standalone release uses the privacy-reviewed public v1 baseline.

Applicant entries, coursework, offers, drafts, financial scenarios and personal research annotations are saved in the browser's local storage. This is ordinary device storage, without application-level encryption. A workspace backup or printed plan can contain personal information. People sharing a browser profile may be able to see that information. A different device or browser needs an explicit export and import.

The first hosted visit requests application files from GitHub Pages. The scoped service worker caches the application and launcher assets. It does not cache external provider requests, credentials, personal backups or third-party links. GitHub provides the public hosting. No analytics or registration service is part of the app.

The offline assistant operates entirely on embedded research. External provider mode is optional. It asks for a compatible HTTPS endpoint, shows the destination before sending the typed question and matching public research excerpts, and keeps credentials in memory. Text the user includes in a question will be transmitted if they confirm. The application displays provider output as text. No live paid endpoint was needed for testing.

The import routines check file size, schema version, field types, dates, references, recursion, numeric bounds and unsafe keys. Dated research updates require HTTPS citation URLs and apply transactionally. HTML text and links in the public interface are escaped. Automated tests cover rejected imports, literal notes, a simulated external response and disabled local storage. Release checks examine public files for private applicant identifiers and common secret formats. These are scoped engineering checks, rather than a third-party security certification.
