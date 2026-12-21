import { CaseLinkImportResponseData } from '@admin-types/case-link-import/case-link-import.interface';
import { CaseLinkImportResponse } from '@admin-types/case-link-import/case-link-import.type';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CaseLinkImportService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/admin/case-link-imports';

  importCaseLinks(file: File): Observable<CaseLinkImportResponse> {
    const formData = new FormData();
    const csvFile = file.type === 'text/csv' ? file : new File([file], file.name, { type: 'text/csv' });
    formData.append('file', csvFile, csvFile.name);
    return this.http.post<CaseLinkImportResponseData>(this.baseUrl, formData).pipe(map(this.mapResponse));
  }

  getFailures(importId: number, pageNumber: number, pageSize: number): Observable<CaseLinkImportResponse> {
    return this.http
      .get<CaseLinkImportResponseData>(`${this.baseUrl}/${importId}/failures`, {
        params: {
          page_number: pageNumber,
          page_size: pageSize,
        },
      })
      .pipe(map(this.mapResponse));
  }

  private mapResponse(response: CaseLinkImportResponseData): CaseLinkImportResponse {
    return {
      importId: response.import_id,
      status: response.status,
      totalRows: response.total_rows,
      successfulRows: response.successful_rows,
      failedRows: response.failed_rows,
      currentPage: response.current_page,
      pageSize: response.page_size,
      totalPages: response.total_pages,
      totalItems: response.total_items,
      failures: response.failures.map((failure) => ({
        rowNumber: String(failure.row_number),
        case1CaseNumber: failure.case_1_case_number ?? '',
        case1Courthouse: failure.case_1_courthouse ?? '',
        case2CaseNumber: failure.case_2_case_number ?? '',
        errorCode: failure.error_code,
        errorMessage: failure.error_message,
      })),
    };
  }
}
