/** Budget, projects, contract awards and programs, shown on the Transparency page. */
import budgetJson from '../../data/municipal-budget.json'
import fiscalJson from '../../data/fiscal-reports.json'
import dpwhJson from '../../data/dpwh-projects.json'
import procurementJson from '../../data/procurement-awards.json'
import bidNoticesJson from '../../data/bid-notices.json'
import procurementTotalsJson from '../../data/procurement-totals.json'
import programsJson from '../../data/programs-and-funding.json'

export type BudgetItem = {
  fiscal_year: number; label: string; amount_php: string; evidence: string; number: string
  municipal_record_ids: number[]; approved_on_as_listed: string; notes?: string; source_url: string; checked_on: string
}
export type FiscalReport = {
  fiscal_year: number; label: string; amount_php: string; reported_precision_php: number
  original_publication: string; source_publisher: string; verification: string
  official_catalog_url: string; source_url: string; checked_on: string
}
export type DpwhProject = {
  dpwh_contract_id: string; title: string; type_of_work: string | null; program: string | null
  source_of_funds: string | null; award_date: string | null; start_date: string | null
  target_end_date: string | null; actual_end_date: string | null; contractor: string | null
  source_url: string; infrastructure_year: number; status_in_snapshot: string
  physical_progress_pct: number | null; approved_budget_php: string | null; contract_cost_php: string | null
  amount_paid_php_as_reported: string | null; snapshot_url: string; mirror_record_url: string
  snapshot_retrieved_on: string; checked_on: string; note?: string
  official_award?: { awarded_on: string; awarded_contract_price_php: string; approved_budget_php: string; contractor: string; source_url: string }
}
export type ProcurementAward = {
  title: string; procuring_entity: string; awarded_on: string; award_amount_php: string | null
  classification_as_listed: string; supplier_as_listed: string | null; record_type: string
  source_url: string; source_publisher: string; checked_on: string
  award_notice_no?: string; philgeps_file?: string; note?: string
}
/** A job the municipality posted for bidding. PhilGEPS files after September 2025 give no supplier or contract amount. */
export type BidNotice = {
  bid_notice_no: string | null; title: string; posted_on: string; approved_budget_php: string
  procurement_mode: string; status_in_file: string | null; philgeps_file: string; source_url: string; checked_on: string
}
/** PhilGEPS's own yearly count, next to how much of it has published details. */
export type ProcurementTotal = {
  year: number; award_notices: number; contract_amount_php: string; data_as_of: string; source_publisher: string
  source_url: string; checked_on: string; notices_with_details: number; details_amount_php: string; note?: string
}
export type Program = {
  year: number; title: string; scope: string; evidence: string; municipal_record_id?: number
  document_number?: string; source_url: string; service_url?: string; checked_on: string
  plain_title: string; plain_summary: string
  grant_per_semester_php?: string; planned_amount_php?: string; appropriated_amount_php?: string; proposed_amount_php?: string
}

export const municipalBudget = budgetJson as BudgetItem[]
export const fiscalReports = fiscalJson as FiscalReport[]
export const dpwhProjects = dpwhJson as DpwhProject[]
export const procurementAwards = procurementJson as ProcurementAward[]
export const bidNotices = bidNoticesJson as BidNotice[]
export const procurementTotals = procurementTotalsJson as ProcurementTotal[]
export const programs = programsJson as Program[]
