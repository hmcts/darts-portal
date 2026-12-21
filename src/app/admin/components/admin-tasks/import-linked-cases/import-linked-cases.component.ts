import { CaseLinkImportResponse } from '@admin-types/case-link-import/case-link-import.type';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { FileUploadComponent } from '@common/file-upload/file-upload.component';
import { GovukHeadingComponent } from '@common/govuk-heading/govuk-heading.component';
import { LoadingComponent } from '@common/loading/loading.component';
import { ValidationErrorSummaryComponent } from '@common/validation-error-summary/validation-error-summary.component';
import { CaseLinkImportService } from '@services/case-link-import/case-link-import.service';
import { maxFileSizeValidator } from '@validators/max-file-size.validator';
import { finalize } from 'rxjs';
import { ImportResultsComponent } from './import-results/import-results.component';

@Component({
  selector: 'app-import-linked-cases',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    GovukHeadingComponent,
    FileUploadComponent,
    ValidationErrorSummaryComponent,
    LoadingComponent,
    ImportResultsComponent,
  ],
  templateUrl: './import-linked-cases.component.html',
  styleUrl: './import-linked-cases.component.scss',
})
export class ImportLinkedCasesComponent {
  private readonly caseLinkImportService = inject(CaseLinkImportService);
  private readonly destroyRef = inject(DestroyRef);

  readonly maxFileSizeInMB = 25;

  readonly isSubmitted = signal(false);
  readonly isImporting = signal(false);
  readonly importResult = signal<CaseLinkImportResponse | null>(null);
  readonly apiError = signal<string | null>(null);
  readonly filename = signal('');
  readonly isLoadingPage = signal(false);
  readonly pageError = signal<string | null>(null);

  readonly fileControl = new FormControl<File | null>(null, [
    Validators.required,
    maxFileSizeValidator(this.maxFileSizeInMB, `The selected file must be ${this.maxFileSizeInMB}MB or smaller.`),
  ]);

  readonly form = new FormGroup({
    file: this.fileControl,
  });

  get fileErrorMessage(): string {
    if (!this.isSubmitted()) {
      return '';
    }

    if (this.fileControl.hasError('required')) {
      return 'Select a CSV file.';
    }

    if (this.fileControl.hasError('maxFileSize')) {
      return this.fileControl.getError('maxFileSize').message;
    }

    return '';
  }

  get errors(): { fieldId: string; message: string }[] {
    const message = this.fileErrorMessage;
    return message ? [{ fieldId: 'file-upload-case-link-import', message }] : [];
  }

  onSubmit(): void {
    if (this.isImporting() || this.importResult()) {
      return;
    }

    this.isSubmitted.set(true);
    this.apiError.set(null);

    const file = this.fileControl.value;

    if (this.fileControl.invalid || !file) {
      return;
    }

    this.filename.set(file.name);
    this.isImporting.set(true);

    this.caseLinkImportService
      .importCaseLinks(file)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isImporting.set(false))
      )
      .subscribe({
        next: (result) => {
          this.importResult.set(result);
        },
        error: (error: HttpErrorResponse) => {
          this.fileControl.reset();
          this.isSubmitted.set(false);

          if ([400, 413, 422].includes(error.status)) {
            this.apiError.set(
              error.error?.error_message ?? error.error?.title ?? 'The selected CSV file could not be processed.'
            );
          } else {
            this.apiError.set(
              'Unable to confirm the outcome of the import. Check whether the import has completed before submitting the file again.'
            );
          }
        },
      });
  }

  onPageChange(page: number): void {
    const result = this.importResult();
    if (!result || this.isLoadingPage() || (page === result.currentPage && !this.pageError())) {
      return;
    }

    this.isLoadingPage.set(true);
    this.pageError.set(null);

    this.caseLinkImportService
      .getFailures(result.importId, page, result.pageSize)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoadingPage.set(false))
      )
      .subscribe({
        next: (response) => {
          this.importResult.set(response);
        },
        error: () => {
          this.pageError.set(`Unable to load page ${page} of failed rows. Please try another page.`);
        },
      });
  }
}
