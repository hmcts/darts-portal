const express = require('express');
const { DateTime } = require('luxon');

const router = express.Router();
const { localArray } = require('../localArray');
const { getLatestDatefromKey } = require('../utils/date');
const { getRolesByUserId } = require('../users');

const resBody104 = {
  type: 'CASE_104',
  title: 'The requested case cannot be found',
  status: 404,
};

const resBody404 = {
  type: 'CASE_108',
  title: 'Case has expired',
  status: 404,
};

const resBodyAuth100 = {
  type: 'AUTHORISATION_100',
  title: 'User is not authorised for the associated courthouse',
  status: 403,
};

const getLatestRetentionDate = (caseId) => {
  const retentionHistory = localArray('retentionHistory');
  const rows = retentionHistory.value.filter((history) => history.case_id === parseInt(caseId));
  const latest = getLatestDatefromKey(rows, 'retention_last_changed_date');
  return latest?.retention_date;
};

const getLatestRetentionChange = (caseId) => {
  const retentionHistory = localArray('retentionHistory');
  const rows = retentionHistory.value.filter((history) => history.case_id === parseInt(caseId));
  const latest = getLatestDatefromKey(rows, 'retention_last_changed_date');
  return latest?.retention_last_changed_date;
};

// CASES Mock objects
const singleCase = {
  case_id: 1,
  courthouse: 'Swansea',
  courthouse_id: 1,
  case_number: 'C20220620001',
  defendants: ['Defendant Dave'],
  judges: ['Judge Judy'],
  prosecutors: ['Polly Prosecutor'],
  defenders: ['Derek Defender'],
  retain_until_date_time: getLatestRetentionDate(1),
  case_closed_date_time: '2023-08-15T14:57:24.858Z',
  retention_date_time_applied: getLatestRetentionChange(1),
  retention_policy_applied: 'Manual',
  reporting_restrictions: [
    {
      hearing_id: 1,
      event_id: 1,
      event_name: 'Section 4(2) of the Contempt of Court Act 1981',
      event_text: '',
      event_ts: '2023-09-01T09:00:00Z',
    },
    {
      hearing_id: 1,
      event_id: 2,
      event_name: 'Section 39, Children and Young People Act 1933',
      event_text: '',
      event_ts: '2023-09-01T10:00:00Z',
    },
    {
      hearing_id: 2,
      event_id: 3,
      event_name: 'Section 40, Children and Young People Act 1933',
      event_text: '',
      event_ts: '2023-10-10T09:00:00Z',
    },
    {
      hearing_id: 1,
      event_id: 4,
      event_name: 'Restrictions lifted',
      event_text: '',
      event_ts: '2023-09-01T09:00:00Z',
    },
    {
      hearing_id: 3,
      event_id: 5,
      event_name: 'Section 2 of the Sexual Offenders (Amendment) Act 1992',
      event_text: '',
      event_ts: '2023-10-11T09:00:00Z',
    },
  ],
  retain_until: '2023-08-10T11:23:24.858Z',
};

//CASES Mock objects
const singleCaseTwo = {
  case_id: 2,
  courthouse: 'Reading',
  courthouse_id: 2,
  case_number: 'CASE1001',
  defendants: ['Defendant Dave'],
  judges: ['Judge Judy'],
  prosecutors: ['Patrick Prosecutor'],
  defenders: ['Derek Defender'],
};

const singleCaseThree = {
  case_id: 3,
  courthouse: 'Swansea',
  courthouse_id: 3,
  case_number: 'C20220620003',
  defendants: ['Defendant Dave', 'Defendant Derren'],
  judges: ['Judge Judy', 'Judge Paul', 'Judge John', 'Judge James', 'Judge Judy'],
  prosecutors: ['Patrick Prosecutor', 'Paddy Prosecutor'],
  defenders: ['Derek Defender', 'Dileep Defender'],
  case_closed_date_time: '2023-08-15T14:57:24.858Z',
};

const singleCaseFive = {
  case_id: 5,
  courthouse: 'Swansea',
  courthouse_id: 5,
  case_number: 'C20220620005',
  defendants: ['Defendant Dave', 'Defendant Derren'],
  judges: ['Judge Judy', 'Judge Paul', 'Judge John', 'Judge James', 'Judge Judy'],
  prosecutors: ['Patrick Prosecutor', 'Paddy Prosecutor'],
  defenders: ['Derek Defender', 'Dileep Defender'],
};

const singleCaseTen = {
  case_id: 10,
  courthouse: 'Swansea',
  courthouse_id: 5,
  case_number: 'C20220622031',
  defendants: ['Defendant Dennis'],
  judges: ['Judge Julie'],
  prosecutors: ['Paddy Prosecutor'],
  defenders: ['Dileep Defender'],
  is_data_anonymised: true,
  retain_until_date_time: '2023-08-10T11:23:24.858Z',
  data_anonymised_at: '2023-08-10T11:53:24.858Z',
};

const singleCaseTwenty = {
  case_id: 20,
  courthouse: 'Reading',
  courthouse_id: 2,
  case_number: 'C20220622020',
  defendants: ['Defendant Dennis'],
  judges: ['Judge Juliette'],
  prosecutors: ['Paddy Prosecutor'],
  defenders: ['Dileep Defender'],
  retain_until_date_time: '2030-02-10T23:23:24.858Z',
  hearings: [
    {
      id: 20,
      date: '2023-08-10',
      courtroom: '20',
      judges: ['Judge Julian'],
    },
  ],
};

const singleCaseTwentyOne = {
  case_id: 21,
  courthouse: 'Reading',
  courthouse_id: 2,
  case_number: 'C20220622021',
  defendants: ['Defendant Dennis'],
  judges: ['Judge Julian'],
  prosecutors: ['Paddy Prosecutor'],
  defenders: ['Dileep Defender'],
  retain_until_date_time: '2030-08-10T23:23:24.858Z',
  hearings: [
    {
      id: 21,
      date: '2023-08-10',
      courtroom: '21',
      judges: ['Judge Juliette'],
    },
  ],
  linked_cases: [
    {
      case_id: 24,
      case_number: 'C20220622024',
      active_link: true,
    },
  ],
};

const singleCaseTwentyTwo = {
  case_id: 22,
  courthouse: 'Leeds',
  courthouse_id: 14,
  case_number: 'C20220622022',
  defendants: ['Defendant Dave'],
  judges: ['Judge Julian'],
  prosecutors: ['Paddy Prosecutor'],
  defenders: ['Dileep Defender'],
  retain_until_date_time: '2030-08-10T23:23:24.858Z',
  hearings: [
    {
      id: 22,
      date: '2023-08-10',
      courtroom: '22',
      judges: ['Judge Juliette'],
    },
  ],
  linked_cases: [
    {
      case_id: 24,
      case_number: 'C20220622024',
      active_link: false,
    },
  ],
};

const singleCaseTwentyThree = {
  case_id: 23,
  courthouse: 'York',
  courthouse_id: 4,
  case_number: 'C20220622023',
  defendants: ['Defendant Dennis'],
  judges: ['Judge Julian'],
  prosecutors: ['Paddy Prosecutor'],
  defenders: ['Dileep Defender'],
  retain_until_date_time: '2023-08-10T11:23:24.858Z',
  is_data_anonymised: true,
  data_anonymised_at: '2023-08-10T11:53:24.858Z',
  hearings: [
    {
      id: 23,
      date: '2023-08-10',
      courtroom: '23',
      judges: ['Judge Juliette'],
    },
  ],
  linked_cases: [
    {
      case_id: 24,
      case_number: 'C20220622024',
      active_link: true,
    },
  ],
};

const singleCaseTwentyFour = {
  case_id: 24,
  courthouse: 'Reading',
  courthouse_id: 2,
  case_number: 'C20220622024',
  defendants: ['Defendant Dennis'],
  judges: ['Judge Judy', 'Judge Julian', 'Judge John', 'Judge James', 'Judge Judy'],
  prosecutors: ['Paddy Prosecutor'],
  defenders: ['Dileep Defender'],
  retain_until_date_time: '2030-08-10T23:23:24.858Z',
  hearings: [
    {
      id: 24,
      date: '2023-08-10',
      courtroom: '24',
      judges: ['Judge Juliette'],
    },
  ],
  linked_cases: [
    {
      case_id: 21,
      case_number: 'C20220622021',
      active_link: true,
    },
    {
      case_id: 22,
      case_number: 'C20220622022',
      active_link: false,
    },
    {
      case_id: 23,
      case_number: 'C20220622023',
      active_link: true,
    },
  ],
};

const defaultCaseHearings = [
  {
    case_id: 2,
    id: 1,
    date: '2023-09-01',
    judges: ['Bob Ross'],
    courtroom: '4',
    transcript_count: 0,
  },
  {
    case_id: 2,
    id: 2,
    date: '2023-03-01',
    judges: ['Defender Dave'],
    courtroom: '2',
    transcript_count: 2,
  },
  {
    case_id: 1,
    id: 1,
    date: '2023-09-01',
    judges: ['HHJ M. Hussain KC'],
    courtroom: '3',
    transcript_count: 1,
  },
  {
    case_id: 1,
    id: 2,
    date: '2023-10-10',
    courtroom: '4',
    judges: ['Judge Jonny'],
    transcript_count: 2,
  },
  {
    case_id: 1,
    id: 3,
    date: '2023-10-11',
    courtroom: '9',
    judges: ['Alex Jonny (Simulate 403 audio error)'],
    transcript_count: 3,
  },
  {
    case_id: 1,
    id: 4,
    date: '2023-12-01',
    courtroom: '9',
    judges: ['Zach Malik'],
    transcript_count: 50,
  },
  {
    case_id: 1,
    id: 5,
    date: '2024-01-05',
    courtroom: '9',
    judges: ['Fred Masey (Simulate 409 audio error)'],
    transcript_count: 53,
  },
  {
    case_id: 1,
    id: 6,
    date: '2024-03-10',
    courtroom: '11',
    judges: ['Zach Attack (Simulate 413 audio error)'],
    transcript_count: 51,
  },
  {
    case_id: 1,
    id: 7,
    date: '2024-05-07',
    courtroom: '12',
    judges: ['Alex Masey (Simulate 503 audio error)'],
    transcript_count: 48,
  },
  {
    case_id: 16,
    id: 16,
    date: '2025-01-10',
    courtroom: '99',
    judges: ['Chris Huw'],
    transcript_count: 9,
  },
];

const multipleCases = [
  {
    case_id: 1,
    case_number: 'C20220620001',
    courthouse_id: 1,
    courthouse: 'Swansea',
    defendants: ['Defendant Dave'],
    judges: ['Judge Judy'],
    reporting_restriction: 'Section 4(2) of the Contempt of Court Act 1981',
    hearings: [
      {
        id: 1,
        date: '2023-08-10',
        courtroom: '3',
        judges: ['Judge Judy'],
      },
    ],
  },
  {
    case_id: 2,
    case_number: 'C20220620002',
    courthouse: 'Slough',
    courthouse_id: 2,
    defendants: ['Defendant Derren'],
    judges: ['Judge Juniper'],
    hearings: [],
  },
  {
    case_id: 3,
    case_number: 'C20220620003',
    courthouse: 'Reading',
    courthouse_id: 3,
    defendants: ['Defendant Darran', 'Defendant Daniel'],
    judges: ['Judge Julie', 'Judge Judy'],
    reporting_restriction: 'Section 4(2) of the Contempt of Court Act 1981',
    hearings: [
      {
        id: 2,
        date: '2023-08-10',
        courtroom: '3',
        judges: ['Judge Judy'],
      },
    ],
  },
  {
    case_id: 4,
    case_number: 'C20220620004',
    courthouse: 'Windsor',
    courthouse_id: 4,
    defendants: ['Defendant Dileep', 'Defendant Debs'],
    judges: ['Judge Josephine', 'Judge Jackie'],
    hearings: [
      {
        id: 3,
        date: '2023-08-10',
        courtroom: '3',
        judges: ['Judge Judy'],
      },
      {
        id: 4,
        date: '2033-09-10',
        courtroom: '5',
        judges: ['Judge Judy'],
      },
    ],
  },
  {
    case_id: 5,
    case_number: 'C20220620005',
    courthouse: 'Swansea',
    courthouse_id: 5,
    defendants: ['Defendant Dave'],
    judges: ['Judge Judy'],
    reporting_restriction: 'Section 4(2) of the Contempt of Court Act 1981',
    hearings: [
      {
        id: 5,
        date: '2023-08-10',
        courtroom: '1',
        judges: ['Judge Judy'],
      },
    ],
  },
  {
    case_id: 6,
    case_number: 'C20220620006',
    courthouse: 'Slough',
    courthouse_id: 6,
    defendants: ['Defendant Derren'],
    judges: ['Judge Juniper'],
    hearings: [],
  },
  {
    case_id: 7,
    case_number: 'C20220620007',
    courthouse: 'Reading',
    courthouse_id: 7,
    defendants: ['Defendant Darran', 'Defendant Daniel'],
    judges: ['Judge Julie', 'Judge Judy'],
    reporting_restriction: 'Section 4(2) of the Contempt of Court Act 1981',
    hearings: [
      {
        id: 6,
        date: '2023-08-10',
        courtroom: '3',
        judges: ['Judge Judy'],
      },
    ],
  },
  {
    case_id: 8,
    case_number: 'C20220620008',
    courthouse: 'Windsor',
    courthouse_id: 8,
    defendants: ['Defendant Dileep', 'Defendant Debs'],
    judges: ['Judge Josephine', 'Judge Jackie'],
    hearings: [
      {
        id: 7,
        date: '2023-08-10',
        courtroom: '3',
        judges: ['Judge Judy'],
      },
      {
        id: 8,
        date: '2033-09-10',
        courtroom: '5',
        judges: ['Judge Judy'],
      },
    ],
  },
  {
    case_id: 9,
    case_number: 'C20220620009',
    courthouse: 'Swansea',
    courthouse_id: 9,
    defendants: ['Defendant Dave'],
    judges: ['Judge Judy'],
    reporting_restriction: 'Section 4(2) of the Contempt of Court Act 1981',
    hearings: [
      {
        id: 9,
        date: '2023-08-10',
        courtroom: '1',
        judges: ['Judge Judy'],
      },
    ],
  },
  {
    case_id: 10,
    case_number: 'C20220620010',
    courthouse: 'Slough',
    courthouse_id: 10,
    defendants: ['Defendant Derren'],
    judges: ['Judge Juniper'],
    hearings: [],
    is_data_anonymised: true,
    data_anonymised_at: '2023-08-10T11:53:24.858Z',
  },
  {
    case_id: 11,
    case_number: 'C20220620011',
    courthouse: 'Reading',
    courthouse_id: 11,
    defendants: ['Defendant Darran', 'Defendant Daniel'],
    judges: ['Judge Julie', 'Judge Judy'],
    reporting_restriction: 'Section 4(2) of the Contempt of Court Act 1981',
    hearings: [
      {
        id: 10,
        date: '2023-08-10',
        courtroom: '3',
        judges: ['Judge Judy'],
      },
    ],
  },
  {
    case_id: 12,
    case_number: 'C20220620012',
    courthouse: 'Windsor',
    courthouse_id: 12,
    defendants: ['Defendant Dileep', 'Defendant Debs'],
    judges: ['Judge Josephine', 'Judge Jackie'],
    hearings: [
      {
        id: 11,
        date: '2023-08-10',
        courtroom: '3',
        judges: ['Judge Judy'],
      },
      {
        id: 12,
        date: '2033-09-10',
        courtroom: '5',
        judges: ['Judge Judy'],
      },
    ],
  },
  {
    case_id: 13,
    case_number: 'C20220620013',
    courthouse: 'Swansea',
    courthouse_id: 13,
    defendants: ['Defendant Dave'],
    judges: ['Judge Judy'],
    reporting_restriction: 'Section 4(2) of the Contempt of Court Act 1981',
    hearings: [
      {
        id: 13,
        date: '2023-08-10',
        courtroom: '1',
        judges: ['Judge Judy'],
      },
    ],
  },
  {
    case_id: 14,
    case_number: 'C20220620014',
    courthouse: 'Slough',
    defendants: ['Defendant Derren'],
    judges: ['Judge Juniper'],
    hearings: [],
  },
  {
    case_id: 15,
    case_number: 'C20220620015',
    courthouse: 'Reading',
    defendants: ['Defendant Darran', 'Defendant Daniel'],
    judges: ['Judge Julie', 'Judge Judy'],
    reporting_restriction: 'Section 4(2) of the Contempt of Court Act 1981',
    hearings: [
      {
        id: 14,
        date: '2023-08-10',
        courtroom: '3',
        judges: ['Judge Judy'],
      },
    ],
  },
  {
    case_id: 16,
    case_number: 'C20220620016',
    courthouse: 'Windsor',
    defendants: ['Defendant Dileep', 'Defendant Debs'],
    judges: ['Judge Josephine', 'Judge Jackie'],
    hearings: [
      {
        id: 15,
        date: '2023-08-10',
        courtroom: '3',
        judges: ['Judge Judy'],
      },
      {
        id: 16,
        date: '2033-09-10',
        courtroom: '5',
        judges: ['Judge Judy'],
      },
    ],
  },
  singleCaseTwenty,
  singleCaseTwentyOne,
  singleCaseTwentyTwo,
  singleCaseTwentyThree,
  singleCaseTwentyFour,
];

const transcriptOne = [
  {
    transcription_id: 1,
    hearing_id: 2,
    hearing_date: '2023-10-13',
    type: 'Sentencing remarks',
    requested_on: '2024-01-01T00:00:00Z',
    requested_by_name: 'Scott Smith',
    status: 'Requested',
    courtroom: '1',
  },
  {
    transcription_id: 1,
    hearing_id: 2,
    hearing_date: '2023-10-12',
    type: 'Court log',
    requested_on: '2024-01-02T00:00:00Z',
    requested_by_name: 'Chris Evans',
    status: 'Awaiting Authorisation',
    courtroom: '1',
  },
  {
    transcription_id: 1,
    hea_id: 2,
    hearing_date: '2023-10-11',
    type: 'Sentencing remarks',
    requested_on: '2024-01-10T00:00:00Z',
    requested_by_name: 'Carl Edwards',
    status: 'Approved',
    courtroom: '1',
  },
  {
    transcription_id: 1,
    hea_id: 2,
    hearing_date: '2023-10-10',
    type: 'Antecedents',
    requested_on: '2023-10-12T00:00:00Z',
    requested_by_name: 'Rhys Jones',
    status: 'Rejected',
    courtroom: '1',
  },
  {
    transcription_id: 1,
    hea_id: 2,
    hearing_date: '2023-10-15',
    type: 'Sentencing remarks',
    requested_on: '2023-11-11T00:00:00Z',
    requested_by_name: 'Jarred Collins',
    status: 'With Transcriber',
    courtroom: '1',
  },
  {
    transcription_id: 1,
    hea_id: 2,
    hearing_date: '2023-10-01',
    type: 'Mitigation',
    requested_on: '2023-11-12T00:00:00Z',
    requested_by_name: 'Gary Jones',
    status: 'Complete',
    courtroom: '1',
  },
  {
    transcription_id: 1,
    hea_id: 2,
    hearing_date: '2023-10-29',
    type: 'Sentencing remarks',
    requested_on: '2023-10-16T00:00:00Z',
    requested_by_name: 'Phil Davies',
    status: 'Closed',
    courtroom: '1',
  },
  {
    transcription_id: 9,
    hearing_id: 1,
    hearing_date: '2023-09-01',
    type: 'Court log',
    requested_on: '2023-11-17T12:53:07Z',
    requested_by_name: 'Eric Bristow',
    status: 'Complete',
    courtroom: '5',
  },
];

const transcriptTwo = [
  {
    transcription_id: 1,
    hea_id: 2,
    hearing_date: '2023-10-12',
    type: 'Sentencing remarks',
    requested_on: '2023-10-12T00:00:00Z',
    requested_by_name: 'Joe Bloggs',
    status: 'Requested',
    courtroom: '1',
  },
  {
    transcription_id: 1,
    hea_id: 2,
    hearing_date: '2023-10-12',
    type: 'Sentencing remarks',
    requested_on: '2023-10-12T00:00:00Z',
    requested_by_name: 'Joe Bloggs',
    status: 'Awaiting Authorisation',
    courtroom: '1',
  },
  {
    transcription_id: 1,
    hea_id: 2,
    hearing_date: '2023-10-12',
    type: 'Sentencing remarks',
    requested_on: '2023-10-12T00:00:00Z',
    requested_by_name: 'Joe Bloggs',
    status: 'Complete',
    courtroom: '1',
  },
  {
    transcription_id: 1,
    hearing_id: 2,
    hearing_date: '2023-10-12',
    type: 'Sentencing remarks',
    requested_on: '2023-10-12T00:00:00Z',
    requested_by_name: 'Joe Bloggs',
    status: 'Rejected',
    courtroom: '1',
  },
];

const defaultAnnotations = [
  {
    case_id: 1,
    annotation_id: 2,
    hearing_id: 3,
    hearing_date: '2023-10-11',
    annotation_ts: '2023-10-06T12:00:00.000Z',
    annotation_text: 'A summary notes of this annotation...',
    annotation_documents: [
      {
        annotation_document_id: 1,
        file_name: 'Annotation.doc',
        file_type: 'DOC',
        uploaded_by: 'Mr User McUserFace',
        uploaded_ts: '2023-12-15T12:00:00.000Z',
      },
    ],
  },
  {
    case_id: 1,
    annotation_id: 3,
    hearing_id: 4,
    hearing_date: '2023-12-01',
    annotation_ts: '2023-12-16T12:00:00.000Z',
    annotation_text: 'A summary note of this annotation...',
    annotation_documents: [
      {
        annotation_document_id: 4,
        file_name: 'AnnotationBeta.doc',
        file_type: 'DOCX',
        uploaded_by: 'Mrs Jane Ince',
        uploaded_ts: '2024-01-16T12:00:00.000Z',
      },
    ],
  },
  {
    case_id: 2,
    annotation_id: 1,
    hearing_id: 2,
    hearing_date: '2023-09-01',
    annotation_ts: '2023-12-15T12:00:00.000Z',
    annotation_text: 'A summary notes of this annotation...',
    annotation_documents: [
      {
        annotation_document_id: 1,
        file_name: 'Annotation.doc',
        file_type: 'DOC',
        uploaded_by: 'Mr User McUserFace',
        uploaded_ts: '2023-12-15T12:00:00.000Z',
      },
    ],
  },
  {
    case_id: 5,
    annotation_id: 1,
    hearing_id: 2,
    hearing_date: '2023-09-01',
    annotation_ts: '2023-12-15T12:00:00.000Z',
    annotation_text: 'A summary notes of this annotation...',
    annotation_documents: [
      {
        annotation_document_id: 1,
        file_name: 'Annotation.doc',
        file_type: 'DOC',
        uploaded_by: 'Mr User McUserFace',
        uploaded_ts: '2023-12-15T12:00:00.000Z',
      },
    ],
  },
];

const events = [
  {
    id: 1,
    hearing_id: 1,
    hearing_date: '2024-04-24',
    timestamp: '2024-04-24T14:30:00Z',
    name: 'Event one name',
    text: 'Event one text',
    is_data_anonymised: false,
    courtroom: 'Courtroom 101',
  },
  {
    id: 2,
    hearing_id: 1,
    hearing_date: '2024-04-24',
    timestamp: '2024-04-24T14:31:00Z',
    name: 'Event two name',
    text: 'Event two text',
    is_data_anonymised: false,
    courtroom: 'Courtroom 2',
  },
  {
    id: 3,
    hearing_id: 1,
    hearing_date: '2024-04-24',
    timestamp: '2024-04-24T14:32:00Z',
    name: 'Event three name',
    text: 'Event three text',
    is_data_anonymised: false,
    courtroom: 'Courtroom 121',
  },
  {
    id: 4,
    hearing_id: 1,
    hearing_date: '2024-04-24',
    timestamp: '2024-04-24T15:32:00Z',
    name: 'Event four name',
    text: 'Event four text',
    is_data_anonymised: true,
    courtroom: 'Courtroom 121',
  },
];

const hearings = localArray('hearings');
// Clear out old values on restart
hearings.value = defaultCaseHearings;

const getHearingsByCaseId = (caseId) => {
  const filteredHearings = hearings.value.filter((hearing) => hearing.case_id === parseInt(caseId));
  return filteredHearings.map((record) => {
    // Remove case_id key
    const { case_id, ...filteredHearing } = record;
    return filteredHearing;
  });
};

const annotations = localArray('annotations');
// Clear out old values on restart
annotations.value = defaultAnnotations;

const getAnnotationsByCaseId = (caseId) => {
  const filteredAnnotations = annotations.value.filter((annotation) => annotation.case_id === parseInt(caseId));
  // Remove case_id key
  return filteredAnnotations.map((record) => {
    const { case_id, ...filteredAnnotation } = record;
    return filteredAnnotation;
  });
};

// Advanced search stub API
router.post('/search', (req, res) => {
  const searchTerms = req.body;
  const notNullProperties = Object.keys(searchTerms).filter((x) => searchTerms[x] != undefined).length;

  // expected API response if searching for courthouse only
  if (notNullProperties === 1 && searchTerms.courthouse_ids) {
    const resBody102 = {
      type: 'CASE_102',
      title: 'Search criteria is too broad, please add at least 1 more criteria to search for.',
      status: 422,
    };
    return res.status(422).send(resBody102);
  }
  // yield many results by doing a judge search "Judge Judy"
  if (notNullProperties === 2 && searchTerms.judge_name) {
    return res
      .status(200)
      .send(
        multipleCases.filter(
          (c) =>
            c.judges.includes(searchTerms.judge_name) ||
            c.hearings.find((h) => h.judges.includes(searchTerms.judge_name))
        )
      );
  }
  // also yield many results by doing a defendant search "Defendant Dennis"
  if (notNullProperties === 2 && searchTerms.defendant_name) {
    return res.status(200).send(multipleCases.filter((c) => c.defendants.includes(searchTerms.defendant_name)));
  }
  switch (req.body.case_number) {
    case 'INTERNAL_SERVER_ERROR':
      res.sendStatus(500);
      break;
    case 'TIMEOUT':
      res.sendStatus(504);
      break;
    case 'TOO_MANY_RESULTS':
      res.status(422).send({
        type: 'CASE_100',
        title: 'Too many results have been returned. Please change search criteria.',
        status: 422,
      });
      break;
    case 'UNKNOWN_ERROR':
      res.status(422).send({
        type: 'CASE_103',
        title: 'The request is not valid.',
        status: 422,
      });
      break;
    case 'ALL':
      res.status(200).send(multipleCases);
      break;
    default:
      res.status(200).send(multipleCases.filter((c) => c.case_number === req.body.case_number));
      break;
  }
});

// CASES STUB APIs
// Simple search
router.get('/:caseId', (req, res) => {
  singleCase.case_id = req.params.caseId;
  singleCase.retain_until_date_time = getLatestRetentionDate(singleCase.case_id);
  singleCase.retention_date_time_applied = getLatestRetentionChange(singleCase.case_id);

  switch (req.params.caseId) {
    // this is returned by the API when a non-integer is passed as the case ID
    case '400':
      res.status(400).send({
        title: 'Bad request',
        status: 400,
      });
      break;
    case '403':
      res.status(403).send(resBodyAuth100);
      break;
    case '404':
      res.status(404).send(resBody104);
      break;
    case '500':
      res.sendStatus(500);
      break;
    case '2':
      res.send(singleCaseTwo);
      break;
    case '3':
      res.send(singleCaseThree);
      break;
    case '5':
      res.send(singleCaseFive);
      break;
    case '10':
      res.send(singleCaseTen);
      break;
    case '20':
      res.send(singleCaseTwenty);
      break;
    case '21':
      res.send(singleCaseTwentyOne);
      break;
    case '22':
      res.send(singleCaseTwentyTwo);
      break;
    case '23':
      res.send(singleCaseTwentyThree);
      break;
    case '24':
      res.send(singleCaseTwentyFour);
      break;
    default:
      res.send(singleCase);
      break;
  }
});

// CASES STUB APIs
// transcripts stub data
router.get('/:caseId/transcripts', (req, res) => {
  // if the user only has TRANSLATION_QA role, the respond with 403
  const userRoles = getRolesByUserId(parseInt(req.headers.user_id, 10));
  if (userRoles?.length === 1 && userRoles[0].roleName === 'TRANSLATION_QA') {
    return res.status(403).send(resBodyAuth100);
  }

  singleCase.case_id = req.params.caseId;
  singleCase.retain_until_date_time = getLatestRetentionDate(singleCase.case_id);
  singleCase.retention_date_time_applied = getLatestRetentionChange(singleCase.case_id);

  switch (req.params.caseId) {
    case '404':
      res.status(404).send(resBody104);
      break;
    case '1':
      res.send(transcriptOne);
      break;
    case '10':
      res.status(404).send(resBody404);
      break;
    default:
      res.send(transcriptTwo);
      break;
  }
});

// CASES STUB APIs
// hearings
router.get('/:caseId/hearings', (req, res) => {
  const caseId = req.params?.caseId;
  switch (caseId) {
    case undefined:
    case '404':
      res.status(404).send(resBody104);
      break;
    case '2':
      res.send(getHearingsByCaseId(caseId));
      break;
    case '10':
      res.status(404).send(resBody404);
      break;
    case '16':
      res.send(getHearingsByCaseId(16));
      break;
    default:
      // Just leaving this as 1 at the moment to replicate
      // existing data, for potential future expansion
      res.send(getHearingsByCaseId(1));
      break;
  }
});

// CASES STUB APIs
// annotations stub
router.get('/:caseId/annotations', (req, res) => {
  const caseId = req.params?.caseId;
  switch (caseId) {
    case undefined:
    case '404':
      res.status(404).send(resBody104);
      break;
    case '10':
      res.status(404).send(resBody404);
      break;
    default:
      res.send(getAnnotationsByCaseId(caseId));
      break;
  }
});

router.get('/:caseId/events', (req, res) => {
  const caseId = req.params?.caseId;
  const pageNumber = parseInt(req.query.page_number) || null;
  const pageSize = parseInt(req.query.page_size) || null;
  const sortBy = req.query.sort_by;
  const sortOrder = (req.query.sort_order || 'ASC').toUpperCase();

  switch (caseId) {
    case '10':
      res.status(404).send(resBody404);
      break;

    case '16':
      const manyEvents = Array.from({ length: 1520 }, (_, i) => {
        const base = events[i % events.length];
        const timestamp = DateTime.fromISO(base.timestamp).plus({ minutes: i }).toISO();

        return {
          ...base,
          id: i + 1,
          timestamp,
          name: `Event ${i + 1} name`,
          text: `Event ${i + 1} text`,
        };
      });

      let sortedEvents = [...manyEvents];
      const validSortFields = ['hearingDate', 'timestamp', 'eventName', 'courtroom', 'text'];

      if (sortBy && validSortFields.includes(sortBy)) {
        sortedEvents.sort((a, b) => {
          const valA = a[sortBy];
          const valB = b[sortBy];

          if (valA < valB) return sortOrder === 'ASC' ? -1 : 1;
          if (valA > valB) return sortOrder === 'ASC' ? 1 : -1;
          return 0;
        });
      }

      if (pageNumber && pageSize) {
        const start = (pageNumber - 1) * pageSize;
        const pagedData = sortedEvents.slice(start, start + pageSize);

        res.send({
          current_page: pageNumber,
          page_size: pageSize,
          total_pages: Math.ceil(sortedEvents.length / pageSize),
          total_items: sortedEvents.length,
          data: pagedData,
        });
      } else {
        res.send(sortedEvents);
      }

      break;

    default:
      res.send({
        current_page: pageNumber,
        page_size: pageSize,
        total_pages: 1,
        total_items: events.length,
        data: events,
      });
      break;
  }
});

module.exports = router;
