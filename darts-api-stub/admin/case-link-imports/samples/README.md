# Case link import sample files

These CSV files contain dummy data for testing the case link import functionality.

The contents of the CSV files is irrelevant because the stub determines its response from the uploaded filename, rather than processing the contents of the CSV.

## Sample files available

| Filename | Simulated behaviour | Notes |
| --- | --- | --- |
| success.csv | 4 successful rows, no failures | For testing a green banner |
| partial-failure.csv | 3 successful rows, 1 failure | For simply testing a red banner without paginated results |
| paginated-failures.csv | 45 successful rows, 305 failures | For testing paginated failure record functionality |
| invalid.csv | HTTP 422 - malformed CSV | For testing an invalid/corrupt CSV file |
| slow.csv | Successful import after a 5-second delay | For observing the spinning page loading component |
| timeout.csv | HTTP 504 after a 5-second delay | For testing system failures |

Any other CSV filename returns the default successful response.

## Pagination

When uploading paginated-failures.csv, the stub simulates an import of 350 rows, comprising 45 successful rows and 305 failed rows, even though the file only contains 4 records.

The failures are returned across four pages:

| Page | Failure records | Response |
| --- | --- | --- |
| 1 | 100 | HTTP 200 |
| 2 | 100 | HTTP 200 |
| 3 | 100 | HTTP 500 (simulated error) |
| 4 | 5 | HTTP 200 |

Successful pagination requests have a simulated delay of 1 second.

Page 3 immediately returns an HTTP 500 response to allow
testing of pagination error handling and recovery.
