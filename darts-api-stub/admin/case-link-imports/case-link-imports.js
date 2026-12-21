const express = require('express');
const { formidable } = require('formidable');
const { Writable } = require('node:stream');
const router = express.Router();

const defaultPageSize = 100;

function createImport(importId, successfulRows, failedRows) {
  return {
    import_id: importId,
    status: failedRows > 0 ? 'COMPLETED_WITH_ERRORS' : 'COMPLETED',
    total_rows: successfulRows + failedRows,
    successful_rows: successfulRows,
    failed_rows: failedRows,
    failures: createFailures(failedRows),
  };
}

function getImportResult(importId) {
  switch (importId) {
    case 1:
      return createImport(1, 4, 0);
    case 2:
      return createImport(2, 3, 1);
    case 3:
      return createImport(3, 45, 305);
    case 5:
      return createImport(5, 4, 0);
    default:
      return null;
  }
}

function createFailures(count) {
  return Array.from({ length: count }, (_, index) => ({
    row_number: index + 2,
    case_1_case_number: `TEST${String(index + 1).padStart(4, '0')}`,
    case_1_courthouse: 'YORK',
    case_2_case_number: `CPTEST${String(index + 1).padStart(4, '0')}`,
    error_code: 'CASE_1_NOT_FOUND',
    error_message: 'Case 1 does not exist and must already exist',
  }));
}

function paginate(result, pageNumber = 1, pageSize = defaultPageSize) {
  const startIndex = (pageNumber - 1) * pageSize;

  return {
    ...result,
    current_page: pageNumber,
    page_size: pageSize,
    total_pages: Math.ceil(result.failed_rows / pageSize),
    total_items: result.failed_rows,
    failures: result.failures.slice(startIndex, startIndex + pageSize),
  };
}

router.post('/', async (req, res) => {
  try {
    const form = formidable({
      maxFiles: 1,
      maxFileSize: 25 * 1024 * 1024,
      allowEmptyFiles: true,
      minFileSize: 0,
      fileWriteStreamHandler: () =>
        new Writable({
          write(_chunk, _encoding, callback) {
            callback();
          },
        }),
    });
    const [, files] = await form.parse(req);
    const file = files.file?.[0];
    if (!file) {
      return res.status(400).json({
        status: 400,
        title: 'A CSV file must be supplied',
      });
    }

    const filename = file.originalFilename?.toLowerCase();
    let result;
    let importId;
    switch (filename) {
      case 'partial-failure.csv':
        importId = 2;
        break;

      case 'paginated-failures.csv':
        importId = 3;
        break;

      case 'invalid.csv':
        return res.status(422).json({
          type: 'CASE_113',
          title: 'The file must contain well-formed UTF-8 CSV',
          status: 422,
          import_id: 4,
          error_code: 'MALFORMED_CSV',
          error_message: 'The file must contain well-formed UTF-8 CSV',
        });

      case 'slow.csv':
        await new Promise((resolve) => setTimeout(resolve, 5000));
        importId = 5;
        break;

      case 'timeout.csv':
        await new Promise((resolve) => setTimeout(resolve, 5000));

        return res.status(504).json({
          status: 504,
          title: 'Gateway timeout',
        });

      default:
        importId = 1;
    }
    result = getImportResult(importId);
    return res.json(paginate(result));
  } catch (error) {
    const status = error.httpCode || 500;

    return res.status(status).json({
      status,
      title: 'Unable to process the uploaded file',
    });
  }
});

router.get('/:importId/failures', async (req, res) => {
  const importId = Number(req.params.importId);
  const pageNumber = Number(req.query.page_number ?? 1);
  const pageSize = Number(req.query.page_size ?? defaultPageSize);

  if (!Number.isInteger(pageNumber) || pageNumber < 1 || !Number.isInteger(pageSize) || pageSize < 1) {
    return res.status(400).json({
      status: 400,
      title: 'Invalid pagination parameters',
    });
  }

  if (pageSize > defaultPageSize) {
    return res.status(422).json({
      status: 422,
      title: 'Page size must not exceed 100',
    });
  }

  const result = getImportResult(importId);

  if (!result) {
    return res.status(404).json({
      status: 404,
      title: 'Import not found',
    });
  }
  if (importId === 3 && pageNumber === 3) {
    return res.status(500).json({
      status: 500,
      title: 'Unable to retrieve failed rows',
    });
  }
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return res.json(paginate(result, pageNumber, pageSize));
});

module.exports = router;
