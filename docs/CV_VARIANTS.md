# Role-specific CV variants

The portfolio keeps one general Spanish and English CV under the existing public paths. Additional application-ready variants are generated from the same factual source in `scripts/cv_content.py`.

## Available profiles

- `power-platform`: prioritizes Power Apps, Dataverse, Power Automate, SharePoint, governance, and release practices.
- `development-supervisor`: prioritizes requirements discovery, feasibility, estimation, prioritization, delegation, delivery, and team enablement.
- `software-developer`: prioritizes .NET, APIs, data, React, TypeScript, integrations, testing, and hands-on implementation.

Each profile has Spanish and English DOCX/PDF versions. Spanish includes the professional photo; English remains text-only and ATS-first.

## Harvard layout for ATS portals

The general CV and the three profiles also exist in a Harvard layout, in both languages: black serif type, institution first, dates aligned to the right, one column, no photo, tables, or text boxes. Use these for application portals, above all in Spanish, where every other version carries a photo. The facts are identical; only the layout changes. The headline and summary are kept, although the classic Harvard template omits them, because they carry the role keywords a portal searches for.

## Output locations

- Editable files: `documents/cv/variants/`
- Application PDFs: `public/cv/variants/`
- Verified PDF copies: `output/pdf/variants/`
- Harvard DOCX and PDF files: `documents/cv/harvard/` (kept out of `public/`, so they are not deployed)

These variants are intentionally not linked from the public portfolio header. Choose the closest version for each vacancy and review the vacancy-specific terminology before submitting it. Do not add keywords for technologies or responsibilities that Joaquín cannot support in an interview.

## Regeneration

Use any Python 3 runtime on Windows (the PDFs embed the system Arial and Times New Roman fonts):

```powershell
<workspace-python> -m pip install -r scripts/requirements-cv.txt
<workspace-python> scripts/build_cvs.py
<workspace-python> scripts/build_cv_pdfs.py
<workspace-python> scripts/verify_cvs.py
```

After any content or layout change, render every DOCX and PDF, inspect all one-page outputs, and run `npm run validate`.
