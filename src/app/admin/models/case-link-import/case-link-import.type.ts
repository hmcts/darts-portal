export type CaseLinkImportResponse = {
  importId: number;
  status: string;
  totalRows: number;
  successfulRows: number;
  failedRows: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  failures: CaseLinkImportFailure[];
};

export type CaseLinkImportFailure = {
  rowNumber: string;
  case1CaseNumber: string;
  case1Courthouse: string;
  case2CaseNumber: string;
  errorCode: string;
  errorMessage: string;
};
