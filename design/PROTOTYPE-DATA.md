# BetterLumban prototype data guide

Use placeholder content in the mockup. The fields and actions below reflect the data collected for BetterLumban.

## Screens, fields, and actions

| Screen | Information to show | Buttons and controls |
| --- | --- | --- |
| **Officials** | Name, role, and listed duties or committees when available. [Officials](data/officials.json) | **View official** opens their details. **View source** opens the municipal roster. |
| **Contacts and hotlines** | Office or hotline name, phone numbers, and email, address, office hours, or official social page when listed. [Contacts](data/contacts.json) | **Call**, **Email**, and **Official page** appear when the matching contact details exist. Give each listed phone number its own call link. |
| **Barangays** | Barangay name, PSGC code, urban or rural classification, population, and census year. [Barangays](data/barangays.json) | **View barangay** opens its profile. **View PSA source** opens the source table. |
| **Services** | Service title, responsible office when listed, Charter section, and page number. The Charter listing also has an edition title, contact text, and a PDF link. [Service index](data/charter-services.json) · [Charter](data/citizens-charter.json) | **Search services** and **Filter by office**. **Open Charter page** opens the source PDF at the service’s listed page. **Open full Charter** opens the PDF from the top. |
| **Ordinances and resolutions** | Document type and number, title, listed approval date, authors, coauthors, and tags when listed. [Legislation](data/legislation.json) | **Search by number or title**, **Filter by type or year**, and **View details**. Show **Request a copy** when the request link is available. It opens the municipality’s general contact page. **Open document** appears when a direct document link exists. |
| **Budget and finances** | Fiscal year, label, amount, what the figure represents, and source. Budget entries may also show a resolution number, listed approval date, and a note. Fiscal figures may carry a precision or verification note. [Municipal budget](data/municipal-budget.json) · [Fiscal reports](data/fiscal-reports.json) | **Filter by fiscal year**, **View details**, and **View source**. Keep approved amounts, reported fiscal figures, and investment plans identifiable by their labels. |
| **Projects and programs** | DPWH projects include contract ID, year, title, snapshot status and progress, contract or budget amounts, and optional contractor, funding, and dates. Program records have a year, title, scope, evidence, and an optional amount or service link. [DPWH projects](data/dpwh-projects.json) · [Programs and funding](data/programs-and-funding.json) | **Filter by year**, **View project** or **View program**, and **View source**. **View service** appears when a program links to Charter instructions. |
| **Procurement awards** | Award title, procuring entity, award date, award amount, classification, and supplier when listed. [Procurement awards](data/procurement-awards.json) | **Search awards**, **Filter by year or classification**, and **View award source**. |

## States the prototype should show

- **Missing fields** can be omitted on cards. Use **Not listed** on a detail page when readers would expect a value. Keep an unknown amount or progress value distinct from zero.
- **Document access** currently means **Request a copy** for the legislative entries. Reserve **Open document** for a record with a direct file URL. Service fees, requirements, and processing times live in the Charter PDF.
- **Freshness** belongs beside status or progress when shown. Label a project’s **Snapshot date** and keep it distinct from the date BetterLumban last checked the source.
- **Money labels** should name the amount, such as **Approved budget**, **Contract cost**, **Award amount**, or **Reported payments**. A proposal or investment plan can have an amount before implementation is confirmed.
- **Empty filters** should show **No matching records** and a **Clear filters** action. Preserve a **View source** link on detail pages so residents can check the original listing.
