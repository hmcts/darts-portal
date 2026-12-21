export interface CaseLinkImportResponseData {
  import_id: number;
  status: string;
  total_rows: number;
  successful_rows: number;
  failed_rows: number;
  current_page: number;
  page_size: number;
  total_pages: number;
  total_items: number;
  failures: CaseLinkImportFailureData[];
}

export interface CaseLinkImportFailureData {
  row_number: number;
  case_1_case_number?: string | null;
  case_1_courthouse?: string | null;
  case_2_case_number?: string | null;
  error_code: string;
  error_message: string;
}
