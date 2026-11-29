/* ==========================================================================
   content.js: window.CONTENT, the single source of truth for copy and data.
   --------------------------------------------------------------------------
   THREE KINDS OF TEXT LIVE HERE. Keep them apart.

   1. VERBATIM LEGAL TEXT (do not edit, shorten or "fix"):
        CONTENT.fullConsent      research/current-consent-text-from-pdf.txt
        CONTENT.esignPoints      brief §3.4 (tg-core ESIGN_POINTS.ts)
        CONTENT.revProc          research/rev-proc-2013-14.txt §5.04(1)(a),(c),(d)
        CONTENT.currentAffirmations  the current app's checkbox / signature text
      Only placeholder substitution is applied:
        {recipientName} -> "Gen Digital Inc."   {startYear} – {endYear} -> "2025 – 2029"
      The PDF's reviewer notes ("Shown on hover or tap", "The paragraph above is
      the server-supplied...", "Shown until...") are omitted per brief §3.1.

   2. RESEARCH COPY (DRAFT, from research/irs-8821-and-forms.md §B2):
        CONTENT.records[].what / .why / .reveals / .strength
      The "DRAFT COPY:" / "DRAFT COPY (if kept):" / "DRAFT COPY (replacement):"
      prefixes are stripped for display. Reviewer notes must say it is draft.

   3. DRAFT UX COPY (new, needs counsel review):
        CONTENT.whyLifeLock, CONTENT.form8821Summary, CONTENT.keyTerms, CONTENT.ui
      Restates only facts that appear in the verbatim documents. Never invents
      facts about Gen (no "never sold", "no ads", etc.).
   ========================================================================== */
(function () {
  'use strict';

  var RECIPIENT = 'Gen Digital Inc.';
  var YEARS = '2025 – 2029';           /* en dash with spaces, as in the PDF */

  /* ------------------------------------------------------------------------
     Fixed facts / sample data (brief §4)
     ------------------------------------------------------------------------ */
  var facts = {
    persona: {
      name: 'Jordan A. Rivera',
      firstName: 'Jordan',
      initials: 'JR',
      addressLines: ['1450 Cedar Lane', 'Tulsa, OK 74103'],   /* as printed on the sample 8821 */
      city: 'Tulsa',
      state: 'OK',
      ssnMasked: 'XXX-XX-1234',
      phone: '(918) 555-0142'
    },
    sessionRef: 'TG-7F3K2',
    date: 'Nov 28, 2026',
    dateLong: 'November 28, 2026',
    dateISO: '2026-11-28',
    signedTime: '2:14 PM CT',
    signedTimestamp: 'Nov 28, 2026 at 2:14 PM CT',
    recipient: RECIPIENT,
    recipientBrand: 'LifeLock',
    recipientRelationship: 'LifeLock is a Gen Digital brand',
    authorizedParty: 'Tax Guardian, LLC',
    taxYears: YEARS,
    taxYearsShort: '2025–2029',
    /* Round 2 (§0c.3): never a bare "3 years" on a surface; the client read it as the timeframe. */
    taxYearsPlain: 'Tax years 2025 through 2029 (last year, this year and the next three)',
    duration: 'until November 28, 2029, or until you revoke your consent or cancel your LifeLock subscription',
    durationEnd: 'November 28, 2029',
    durationText: 'three years from the date signed',
    designees: [
      {
        name: 'Tax Guardian LLC',
        caf: '0315-71442R',
        ptin: null,
        addressLines: ['2837 NW 58th Street', 'Oklahoma City, OK 73112-7002']
      }
    ],   /* client feedback round 1 (§0b.1): only Tax Guardian LLC is named */
    form8821: {
      line3: [
        { type: 'INCOME', form: '1040', years: '2025 THROUGH 2029' },
        { type: 'SEPARATE ASSESSMENT', form: '1040 SEP', years: '2025 THROUGH 2029' },
        { type: 'CIVIL PENALTY, SEC 4980H', form: 'CIV PEN', years: '2025 THROUGH 2029' }
      ],
      ispChecked: true,
      line5Checked: false,   /* unchecked: the IRS revokes prior 8821s on file. Signers should be told (reviewer note). */
      /* Paths are relative to /assets/. Kit resolves them (Kit.asset()). */
      unsigned: { pages: ['8821/8821-sample-unsigned-1.png', '8821/8821-sample-unsigned-2.png'], pdf: '8821/8821-sample-unsigned.pdf' },
      signed:   { pages: ['8821/8821-sample-signed-1.png', '8821/8821-sample-signed-2.png'],   pdf: '8821/8821-sample-signed.pdf' }
    },
    revocation: {
      email: 'support@taxguardian.com',
      mail: 'Tax Guardian, LLC, Revocation Department, 2837 NW 58th Street, Oklahoma City, Oklahoma 73102'
    },
    tigta: { phone: '1-800-366-4484', email: 'complaints@tigta.treas.gov' },
    partner: {
      name: 'Tax Guardian',
      feature: 'IRS Tax Monitoring',
      note: 'Tax Guardian® is a registered trademark of Tax Guardian, Inc.'
    }
  };

  /* ------------------------------------------------------------------------
     1. FULL CONSENT DOCUMENT, VERBATIM
     Structure only (headings, paragraphs, lists). Wording unchanged.
     Block types: {p: text} | {ul: [text, ...]} | {h: text} (sub-heading)
     ------------------------------------------------------------------------ */
  var fullConsent = {
    source: 'research/current-consent-text-from-pdf.txt (Tax Guardian, captured 23 Nov 2026)',
    title: 'Tax Information Authorization',
    intro: 'Please read this before signing. You are authorizing access to your IRS records.',
    summary: [
      { label: 'You authorize', value: 'Tax Guardian, LLC' },
      { label: 'Tax years', value: YEARS },
      { label: 'Records', value: 'IRS Transcript Records, ' + YEARS, recordTypes: true }
    ],
    /* "Included record types" rows from the PDF (shown on hover or tap there). */
    recordTypesLabel: 'Included record types',
    recordTypes: [
      { name: 'Income', code: '1040' },
      { name: 'Separate assessment', code: '1040 SEP' },
      { name: 'Civil penalty, Sec. 4980H', code: 'CIV PEN' },
      { name: 'Interest and dividend income', code: '1099-INT, 1099-DIV' },
      { name: 'Qualified tuition and education expenses', code: '1098-T' },
      { name: 'Student loan interest', code: '1098-E' },
      { name: 'Mortgage interest and real estate', code: '1098' },
      { name: 'Social Security earnings', code: 'SSA earnings records' },
      { name: 'Retirement and health savings contributions', code: '5498, 1099-SA, 5498-SA' },
      { name: 'Gambling winnings', code: 'W-2G' }
    ],
    sections: [
      {
        id: 'agreeing',
        heading: 'What you are agreeing to',
        blocks: [
          { p: 'This Consent to Use and Disclosure of Tax Return Information authorizes Tax Guardian, LLC to use and disclose your tax return information as described below. Refusing to sign may limit optional monitoring and delivery features.' }
        ]
      },
      {
        id: 'notice-7216',
        heading: 'Notice regarding 26 U.S.C. § 7216',
        blocks: [
          { p: 'Tax Guardian, LLC does not prepare or file tax returns. To the extent 26 U.S.C. § 7216 and its regulations apply, this document is intended to serve as your consent under them.' }
        ]
      },
      {
        id: 'purpose',
        heading: 'Purpose and scope',
        blocks: [
          { p: 'You authorize Tax Guardian, LLC to request, retrieve, process, store, analyze, and deliver IRS tax return information in connection with the Tax Guardian software-as-a-service tax monitoring solution, including onboarding, identity verification, transcript requests, monitoring and alerting, reporting, analytics, and administrative portal features.' },
          { p: 'I authorize Tax Guardian, LLC to use and disclose my tax return information for the limited purpose of monitoring my IRS account for tax events, fraud alerts, and refund status, and to provide me with notifications and customer support related to these services.' }
        ]
      },
      {
        id: 'tri',
        heading: 'What counts as tax return information',
        blocks: [
          { p: 'Any information furnished or derived from your tax returns or obtained from the IRS, including account transcripts, return transcripts, wage and income transcripts, payroll tax information (Forms 940/941), penalties, identity and verification data, and related IRS records for the periods you authorize.' }
        ]
      },
      {
        id: 'recipients',
        heading: 'Designated recipients',
        blocks: [
          { p: 'You authorize Tax Guardian, LLC to disclose your tax return information to ' + RECIPIENT + ', and the service providers acting on their behalf for these purposes:' },
          { ul: [
            'Monitoring your IRS tax records for indicators of identity theft, fraudulent or unauthorized filings, and other suspicious activity;',
            'Generating and delivering alerts, notifications, and reports to you, including refund status, balance and payment changes, and audit, examination, or collection notices;',
            'Supporting enrollment, identity verification, customer support, and identity restoration services if fraud is detected; and',
            'Maintaining and improving the security and integrity of those services.'
          ] },
          { p: 'The information disclosed may include your name, address, Social Security number, filing status, and IRS account, return, and wage and income transcript data for the periods shown above. If you consent to this disclosure, federal law may not protect your tax return information from further use or distribution.' }
        ]
      },
      {
        id: 'duration',
        heading: 'How long this lasts, and how to revoke it',
        blocks: [
          { p: 'This consent remains in effect until the earlier of three years from the date signed or your written revocation. You may revoke at any time by written notice to support@taxguardian.com or by mail to Tax Guardian, LLC, Revocation Department, 2837 NW 58th Street, Oklahoma City, Oklahoma 73102. Revocation is prospective only and does not affect use or disclosure already made in reliance on your consent.' }
        ]
      },
      {
        id: 'rights',
        heading: 'Your rights',
        blocks: [
          { p: 'If you believe your tax return information has been disclosed or used improperly in a manner unauthorized by law or without your permission, you may contact the Treasury Inspector General for Tax Administration (TIGTA) by telephone at 1-800-366-4484, or by email at complaints@tigta.treas.gov.' }
        ]
      },
      {
        id: 'protection',
        heading: 'How your information is protected',
        blocks: [
          { p: 'Tax Guardian, LLC safeguards tax return information using appropriate administrative, technical, and physical controls, including encryption, access controls, and incident response, and limits access to personnel and service providers with a need to know, subject to confidentiality obligations.' }
        ]
      }
    ]
  };

  /* The current app's affirmation block (below the document). VERBATIM, for
     reference and comparison. It is NOT part of fullConsent (brief §3.1). */
  var currentAffirmations = {
    form8821: {
      title: 'Form 8821: Authorization to Retrieve IRS Data',
      body: 'This allows Tax Guardian to securely view your IRS transcripts. We cannot change or file anything with the IRS. You may revoke this authorization anytime.',
      link: 'What is this?'
    },
    use: {
      title: 'Consent to USE',
      body: 'I consent to Tax Guardian, LLC using my tax return information for the purposes described under Purpose and scope above.'
    },
    disclose: {
      title: 'Consent to DISCLOSE',
      body: 'I consent to Tax Guardian, LLC disclosing my tax return information to the recipients described under Designated recipients above.'
    },
    signatureLabel: 'Type your full legal name',
    signatureAttestation: 'Your typed name is your electronic signature, with the same legal effect as signing on paper.',
    gateHint: 'Check all three boxes above to continue.',
    scrollHint: 'Scroll through the whole document before you sign it.',
    button: 'Sign & complete'
  };

  /* ------------------------------------------------------------------------
     2. E-SIGN consumer disclosure, VERBATIM (brief §3.4)
     ------------------------------------------------------------------------ */
  var esignPoints = [
    { id: 'consent', title: 'Consent to electronic records', body: 'You agree to receive and sign IRS Form 8821 and related disclosures electronically, rather than on paper.' },
    { id: 'hardware', title: 'Hardware & software', body: 'You need a current web browser, an internet connection, and the ability to view and save PDF documents.' },
    { id: 'paper', title: 'Paper copies', body: 'You may request a free paper copy of any signed record, or download the PDF after signing, at any time.' },
    { id: 'withdraw', title: 'Withdrawing consent', body: 'You can withdraw consent before signing by exiting this session. Withdrawal does not affect records already signed.' },
    { id: 'retained', title: 'Retained record', body: 'A copy of the completed Form 8821, the signing timestamp, and the identity-authentication audit package will be retained as your authorization record.' }
  ];

  /* ------------------------------------------------------------------------
     3. Rev. Proc. 2013-14 §5.04(1) mandatory statements (OPTION 4 ONLY)
     `paragraphs`: "Tax Guardian, LLC" substituted where the text says we/our,
       as §5.04(1) permits ("a tax return preparer may substitute the preparer's
       name where 'we' or 'our' is used"). "our" becomes "Tax Guardian, LLC's".
       One verb is conformed to the new third-person subject ("If we obtain" ->
       "If Tax Guardian, LLC obtains"); flag this in reviewer notes.
     `original`: the verbatim text from research/rev-proc-2013-14.txt.
     ------------------------------------------------------------------------ */
  var TG = 'Tax Guardian, LLC';
  var revProc = {
    source: 'Rev. Proc. 2013-14, §5.04(1) (research/rev-proc-2013-14.txt)',
    substitutionNote: '"we"/"our" replaced with "Tax Guardian, LLC"/"Tax Guardian, LLC\'s"; "If we obtain" conformed to "If Tax Guardian, LLC obtains".',
    disclose: {
      ref: '§5.04(1)(a)',
      label: 'Consent to disclose tax return information in a context other than tax return preparation or auxiliary services',
      paragraphs: [
        'Federal law requires this consent form be provided to you. Unless authorized by law, ' + TG + ' cannot disclose your tax return information to third parties for purposes other than the preparation and filing of your tax return without your consent. If you consent to the disclosure of your tax return information, Federal law may not protect your tax return information from further use or distribution.',
        'You are not required to complete this form to engage ' + TG + '\'s tax return preparation services. If ' + TG + ' obtains your signature on this form by conditioning ' + TG + '\'s tax return preparation services on your consent, your consent will not be valid. If you agree to the disclosure of your tax return information, your consent is valid for the amount of time that you specify. If you do not specify the duration of your consent, your consent is valid for one year from the date of signature.'
      ],
      original: [
        'Federal law requires this consent form be provided to you. Unless authorized by law, we cannot disclose your tax return information to third parties for purposes other than the preparation and filing of your tax return without your consent. If you consent to the disclosure of your tax return information, Federal law may not protect your tax return information from further use or distribution.',
        'You are not required to complete this form to engage our tax return preparation services. If we obtain your signature on this form by conditioning our tax return preparation services on your consent, your consent will not be valid. If you agree to the disclosure of your tax return information, your consent is valid for the amount of time that you specify. If you do not specify the duration of your consent, your consent is valid for one year from the date of signature.'
      ]
    },
    use: {
      ref: '§5.04(1)(c)',
      label: 'Consent to use',
      paragraphs: [
        'Federal law requires this consent form be provided to you. Unless authorized by law, ' + TG + ' cannot use your tax return information for purposes other than the preparation and filing of your tax return without your consent.',
        'You are not required to complete this form to engage ' + TG + '\'s tax return preparation services. If ' + TG + ' obtains your signature on this form by conditioning ' + TG + '\'s tax return preparation services on your consent, your consent will not be valid. Your consent is valid for the amount of time that you specify. If you do not specify the duration of your consent, your consent is valid for one year from the date of signature.'
      ],
      original: [
        'Federal law requires this consent form be provided to you. Unless authorized by law, we cannot use your tax return information for purposes other than the preparation and filing of your tax return without your consent.',
        'You are not required to complete this form to engage our tax return preparation services. If we obtain your signature on this form by conditioning our tax return preparation services on your consent, your consent will not be valid. Your consent is valid for the amount of time that you specify. If you do not specify the duration of your consent, your consent is valid for one year from the date of signature.'
      ]
    },
    tigta: {
      ref: '§5.04(1)(d)',
      label: 'All consents must contain the following statement',
      paragraphs: [
        'If you believe your tax return information has been disclosed or used improperly in a manner unauthorized by law or without your permission, you may contact the Treasury Inspector General for Tax Administration (TIGTA) by telephone at 1-800-366-4484, or by email at complaints@tigta.treas.gov.'
      ],
      original: [
        'If you believe your tax return information has been disclosed or used improperly in a manner unauthorized by law or without your permission, you may contact the Treasury Inspector General for Tax Administration (TIGTA) by telephone at 1-800-366-4484, or by email at complaints@tigta.treas.gov.'
      ]
    }
  };

  /* ------------------------------------------------------------------------
     4. RECORDS: every record type, grouped by transcript type.
     Source: research/irs-8821-and-forms.md §B2 (Rationale table).
       what     = "What it is (plain)"
       reveals  = "Fraud / identity-theft patterns it can reveal"
       why      = "Why we need this" DRAFT COPY, prefix stripped
       strength = "Justification" (reviewer-facing; NOT shown to signers)
       weak     = true where research rates it Weak (flag in reviewer notes)
     kind: 'transcript' rows head each group; 'record' rows sit inside it.
     ------------------------------------------------------------------------ */
  var transcriptTypes = [
    { id: 'account', name: 'Account transcript', tag: 'Account transcript' },
    { id: 'return', name: 'Return transcript', tag: 'Return transcript' },
    { id: 'wage-income', name: 'Wage and income transcript', tag: 'Wage & income transcript' }
  ];

  var records = [
    /* ---- Account transcript group ---- */
    {
      id: 'account-transcript', kind: 'transcript', transcript: 'account',
      name: 'Account transcript', forms: [],
      what: 'Your IRS account history for a year: returns posted, tax assessed, payments, refunds, penalties and notices.',
      reveals: 'A return posted that you didn\'t file (refund fraud); a second return for the same year; a refund sent somewhere you didn\'t choose; surprise balances or freezes; an IRS identity-theft marker added to your account. Lets you check whether a "you owe" call or letter is real.',
      why: 'This is the IRS\'s record of activity on your account. We check it for returns, refunds or balances you don\'t recognize, which can be early signs that someone is using your information.',
      strength: 'Strong', weak: false
    },
    {
      id: 'income-1040', kind: 'record', transcript: 'account',
      name: 'Income', forms: ['1040'], line3: 'INCOME 1040',
      what: 'The authorization for your individual income tax account. It is what lets us pull the transcripts above.',
      reveals: 'Underlies every pattern above.',
      why: 'This lets us view your federal income tax records, the main place where tax-related identity theft shows up.',
      strength: 'Strong, required', weak: false
    },
    {
      id: 'separate-assessment', kind: 'record', transcript: 'account',
      name: 'Separate assessment', forms: ['1040 SEP'], line3: 'SEPARATE ASSESSMENT 1040 SEP',
      what: 'A separate account the IRS sets up when a joint return\'s tax has to be split between spouses, for example in innocent-spouse or bankruptcy cases.',
      reveals: 'A balance put on your separate account from a joint return you didn\'t agree to, including one filed by someone using your SSN as a "spouse."',
      why: 'If a joint tax bill is ever split between spouses, the IRS keeps your share in a separate account. Including it means a balance there won\'t go unnoticed.',
      strength: 'Medium (rare, low cost)', weak: false
    },
    {
      id: 'civil-penalty', kind: 'record', transcript: 'account',
      name: 'Civil penalty, Sec. 4980H', forms: ['CIV PEN'], line3: 'CIVIL PENALTY SEC 4980H CIV PEN',
      what: 'Penalties the IRS assesses that aren\'t tied to a specific tax return, for example a penalty tied to a business\'s unpaid payroll taxes.',
      reveals: 'A penalty you\'ve never heard of, which can mean a business was set up using your identity (the IRS describes thieves getting EINs with a victim\'s SSN). Also helps confirm whether a penalty letter or call is real.',
      /* B2 has two rows for this entry: CIV PEN (Medium) and "Sec. 4980H" (Weak, if kept). Both drafts shown. */
      why: 'Some IRS penalties are kept separate from your tax return records. Including them lets us alert you to a penalty you don\'t recognize.',
      why4980H: 'This covers a health-coverage payment that applies only to large employers. Most people will never have one.',
      strength: 'Medium for civil penalty (CIV PEN). Weak for the "Sec. 4980H" label: research recommends dropping it (MFT 43 is EIN-only).',
      weak: true
    },
    /* ---- Return transcript group ---- */
    {
      id: 'return-transcript', kind: 'transcript', transcript: 'return',
      name: 'Return transcript', forms: [],
      what: 'Most line items from the original 1040 as it was filed: filing status, income, credits, and up to 4 dependents. Available for the current year and 3 prior years.',
      reveals: 'A fake return\'s details: income or business income you never had, dependents you didn\'t claim, education or other credits you didn\'t take, a filing status you didn\'t use.',
      why: 'This shows what was on a tax return filed under your Social Security number. If a return was filed without you, this helps show what it claimed.',
      strength: 'Strong', weak: false
    },
    /* ---- Wage and income transcript group ---- */
    {
      id: 'wage-income-transcript', kind: 'transcript', transcript: 'wage-income',
      name: 'Wage and income transcript', forms: [],
      what: 'Income forms that employers, banks and others sent the IRS under your SSN (W-2, 1099, 1098, 5498 and others). Current year plus 9 prior.',
      reveals: 'Employment-related identity theft: W-2s or 1099s from employers you never worked for. Fabricated W-2s used to back a fake refund return. Unemployment (1099-G) in your name. Unreported-income notices (CP2000) caused by someone else\'s wages.',
      why: 'Employers and banks report the money they pay you to the IRS. We look for income from places you don\'t know, which can mean someone is working or opening accounts with your Social Security number.',
      strength: 'Strong', weak: false
    },
    {
      id: 'interest-dividends', kind: 'record', transcript: 'wage-income',
      name: 'Interest and dividend income', forms: ['1099-INT', '1099-DIV'],
      what: 'Reports from banks and brokerages of interest or dividends paid to you.',
      reveals: 'Bank or brokerage accounts opened in your name at institutions you don\'t use (including synthetic identities and money-mule accounts). Income that triggers an IRS mismatch notice.',
      why: 'Banks report interest and dividends to the IRS. A report from a bank you don\'t use can mean an account was opened in your name.',
      strength: 'Medium–Strong', weak: false
    },
    {
      id: 'tuition', kind: 'record', transcript: 'wage-income',
      name: 'Qualified tuition and education expenses', forms: ['1098-T'],
      what: 'A school\'s report of tuition billed or paid for a student.',
      reveals: 'A school enrollment in your name you don\'t recognize. A record that can be paired with false education-credit claims on a fraudulent return (check against the return transcript).',
      why: 'Colleges report tuition to the IRS. A form from a school you didn\'t attend can be a sign that someone used your identity to enroll or claim a tax credit.',
      strength: 'Medium', weak: false
    },
    {
      id: 'student-loan', kind: 'record', transcript: 'wage-income',
      name: 'Student loan interest', forms: ['1098-E'],
      what: 'A lender\'s report of student-loan interest you paid.',
      reveals: 'A student loan you never took out.',
      why: 'Student loan companies report interest paid. A report for a loan you don\'t have can mean someone borrowed in your name.',
      strength: 'Medium', weak: false
    },
    {
      id: 'mortgage', kind: 'record', transcript: 'wage-income',
      name: 'Mortgage interest and real estate', forms: ['1098'],
      what: 'A lender\'s report of mortgage interest, points and property-tax information.',
      reveals: 'A mortgage or home loan you don\'t recognize (loan fraud). The signal is less common than the others.',
      why: 'Mortgage lenders report interest paid each year. A form for a loan you don\'t know about may be worth a closer look.',
      strength: 'Medium–Weak', weak: false
    },
    {
      id: 'ssa-earnings', kind: 'record', transcript: 'wage-income',
      name: 'Social Security earnings', forms: ['SSA earnings records'],
      what: 'Your lifetime earnings history kept by the Social Security Administration, not the IRS.',
      reveals: 'Wages from unknown employers (employment identity theft). But an IRS Form 8821 does not authorize access to SSA records. The same W-2 signal reaches Tax Guardian through the IRS wage and income transcript.',
      /* B2 "DRAFT COPY (replacement)". */
      why: 'Employers report your wages on Form W-2. We check those reports for employers you don\'t recognize. To see your full Social Security earnings record, visit ssa.gov.',
      strength: 'Weak / inaccurate. Remove, or reword as "W-2 wages reported to the IRS". A Form 8821 does not authorize access to SSA records.',
      weak: true
    },
    {
      id: 'retirement-hsa', kind: 'record', transcript: 'wage-income',
      name: 'Retirement and health savings contributions', forms: ['5498', '1099-SA', '5498-SA'],
      what: 'Reports of IRA contributions (5498) and HSA/MSA distributions (1099-SA) and contributions (5498-SA).',
      reveals: 'Limited: an unknown retirement or HSA account in your name, or distributions you didn\'t take. Rarely cited as an identity-theft signal in IRS sources.',
      /* B2 "DRAFT COPY (if kept)". */
      why: 'Retirement and health savings account providers report activity to the IRS. A report from a provider you don\'t use may be worth checking.',
      strength: 'Weak, consider dropping', weak: true
    },
    {
      id: 'gambling', kind: 'record', transcript: 'wage-income',
      name: 'Gambling winnings', forms: ['W-2G'],
      what: 'A casino\'s or other payer\'s report of gambling winnings and tax withheld.',
      reveals: 'Winnings you didn\'t have, which can mean someone gave your SSN to collect a prize, and which can trigger an IRS mismatch notice.',
      why: 'Casinos and lotteries report large winnings to the IRS. A report you don\'t recognize can mean someone used your Social Security number to collect a prize.',
      strength: 'Medium', weak: false
    }
  ];

  /* Named in the consent text ("What counts as tax return information") but NOT
     requested on the 8821 and with no drafted rationale. Research: out of scope
     for a consumer 8821 (BMF / EIN only). Not rendered by Kit.renderRecords()
     unless {includeOutOfScope:true}. Reviewer notes should flag it. */
  var recordsOutOfScope = [
    {
      id: 'payroll-940-941', kind: 'record', transcript: 'none',
      name: 'Payroll tax returns', forms: ['940', '941'],
      what: 'A business\'s federal unemployment (940) and quarterly payroll (941) returns, filed under an EIN.',
      reveals: 'Relevant only to business identity theft, for example fake 941s and W-2s under a hijacked EIN. Not covered by a consumer 8821 that lists only 1040 / 1040 SEP / civil penalty.',
      why: null,
      strength: 'Out of scope, remove from consent text (unless a business product is planned, which needs its own EIN-based 8821)',
      weak: true
    }
  ];

  /* ------------------------------------------------------------------------
     5. WHY LIFELOCK NEEDS THIS (Concept E half-sheet). DRAFT UX COPY.
     Restates ONLY the four "Designated recipients" purposes and the data list
     from the verbatim consent. Deliberately says nothing about advertising,
     sale, retention or Gen's own practices: those facts are unknown.
     ------------------------------------------------------------------------ */
  var whyLifeLock = {
    status: 'DRAFT UX COPY: restates "Designated recipients" from the current consent. Not legal text.',
    title: 'Why LifeLock needs this',
    intro: 'If you agree, Tax Guardian shares your tax information with Gen Digital Inc., the company behind LifeLock, and the service providers working for it. It is shared for these purposes:',
    purposes: [
      { title: 'Watch for tax fraud', body: 'Check your IRS records for signs of identity theft, tax returns filed without your OK, and other suspicious activity.' },
      { title: 'Keep you informed', body: 'Send you alerts and reports, such as refund status, balance and payment changes, and IRS audit, examination or collection notices.' },
      { title: 'Help if something happens', body: 'Support your enrollment, identity checks, customer support, and identity restoration if fraud is found.' },
      { title: 'Keep the service secure', body: 'Maintain and improve the security and integrity of these services.' }
    ],
    sharedTitle: 'What may be shared',
    shared: 'Your name, address, Social Security number, filing status, and IRS account, return, and wage and income transcript data for ' + YEARS + '.',
    caution: 'Once your tax information is shared, federal law may not protect it from further use or distribution.',
    /* Kept out on purpose; list in reviewer notes as open questions for Gen. */
    unknowns: [
      'Whether Gen uses the data for advertising or sells it (not stated in the consent; do not claim either way).',
      'How long Gen keeps the data after revocation.',
      'Which "service providers acting on their behalf" are involved.'
    ]
  };

  /* ------------------------------------------------------------------------
     5b. FORM 8821 SUMMARY (brief §0, non-negotiable): the designed card that
     sets out the 8821's content during signing. The form itself is shown
     ONLY on request via "View Form 8821 (PDF)". DRAFT UX COPY; facts from §4.
     Rendered by Kit.render8821Summary(container).
     ------------------------------------------------------------------------ */
  var form8821Summary = {
    status: 'DRAFT UX COPY: plain summary of the filled Form 8821 (brief §0, §4).',
    title: 'Your IRS Form 8821, in brief',
    subtitle: 'Tax Information Authorization, filled in with your details',
    rows: [
      { label: 'Who can view', details: 'parties', items: [
        { label: 'Tax Guardian LLC', meta: 'CAF 0315-71442R' }
      ] },
      { label: 'What records', details: 'records', items: [
        { label: 'IRS income tax records', codes: ['1040', '1040 SEP', 'CIV PEN'] }
      ] },
      { label: 'Tax years', details: 'years', value: '2025 through 2029 (last year, this year and the next three)' }
    ],
    /* One sentence: the summary's records row (§0b.2: no Line 3 listing on the surface). */
    recordsSentence: 'Your IRS income tax records: account, return and wage & income transcripts.',
    readOnly: 'Read-only: can\'t file or change anything with the IRS.',
    /* Line 5 is unchecked, so the IRS revokes prior 8821s on file. */
    line5: 'Signing replaces any earlier Form 8821 authorizations you have on file with the IRS.',
    details: 'form',   /* Details center section for read-only / Line 5 */
    viewLabel: 'View Form 8821 (PDF)',
    viewNote: 'The full IRS form, filled in with your details. Review it any time before you sign.'
  };

  /* ------------------------------------------------------------------------
     5c. KEY TERMS (brief §9, FTC 2024 Avast order): recipient, data incl. SSN,
     purpose, duration, revocation. MUST be visible on the first layer, never
     only inside an expander. DRAFT UX COPY restating the verbatim consent.
     Rendered by Kit.renderKeyTerms(container, {only:[ids]}).
     ------------------------------------------------------------------------ */
  /* ------------------------------------------------------------------------
     5b2. GEN DATA FLOW, SURFACE COPY (client feedback round 1, brief §0b.5).
     DRAFT UX COPY, flag in reviewer notes. Gen already holds the identifiers
     and sends them to Tax Guardian to set the service up; Tax Guardian sends
     LifeLock alerts about what it finds. Still discloses that findings can
     include IRS record details. The verbatim full consent is unchanged (its
     data list says what Tax Guardian may share with Gen; counsel decides
     whether that list changes).
     ------------------------------------------------------------------------ */
  var genData = {
    status: 'DRAFT UX COPY (brief §0b.5): reframed Gen data flow. Not legal text; the full consent\'s data list is unchanged.',
    setup: 'LifeLock shares your name, address, date of birth and SSN with Tax Guardian to set this up.',
    alerts: 'Tax Guardian sends LifeLock alerts about what it finds in your IRS records.',
    findings: 'Alerts can include details from those records, such as a changed address or an unfamiliar employer.',
    /* All three, as one surface paragraph. */
    sentence: 'LifeLock shares your name, address, date of birth and SSN with Tax Guardian to set this up. Tax Guardian sends LifeLock alerts about what it finds in your IRS records, which can include details such as a changed address or an unfamiliar employer.'
  };

  var keyTerms = [
    { details: 'gen', id: 'recipient', label: 'Shared with', value: 'Gen Digital Inc. (the company behind LifeLock) and the service providers acting on its behalf.' },
    /* Reframed per §0b.5 (was: the consent's data list). DRAFT. */
    { details: 'gen', id: 'data', label: 'What', value: genData.sentence },
    { details: 'gen', id: 'purpose', label: 'Purpose', value: 'To monitor your IRS records for identity theft and fraud; send you alerts and reports; support enrollment, customer support and identity restoration; and keep those services secure.' },
    { details: 'duration', id: 'duration', label: 'How long', value: 'Until November 28, 2029, or until you revoke your consent or cancel your LifeLock subscription.' },
    { details: 'revoke', id: 'revoke', label: 'To stop', value: 'Revoke any time in the LifeLock app.' }
  ];


  /* ------------------------------------------------------------------------
     5d. DETAILS CENTER (brief §0a, the detail path). Rendered by Kit.openDetails(id).

     details = { title, intro, sections: [Section], aliases: {shortKey: sectionId} }
     Section = { id, title, summary, blocks: [Block] }   (id is the deep-link key)
     Block types (all text plain; the kit escapes it):
       {type:'p', text}                                 paragraph
       {type:'list', items:[text], ordered?:bool}       bullet / numbered list
       {type:'why', title?, text}                       "Why" rationale callout
       {type:'faq', q, a}  or  {type:'faq', items:[{q,a}]}
                                                        accordion; consecutive faq blocks merge
       {type:'table', caption?, head:[..], rows:[[..]]} first cell of each row is a row header
       {type:'confirm', text}                           REVIEWER placeholder ("To confirm"):
                                                        shown only while the Notes toggle is on
       Kit embeds (rendered from verbatim/shared data):
       {type:'records'} {type:'full-consent'} {type:'esign'} {type:'form8821'}
       {type:'key-terms'} {type:'why-lifelock'}
     ------------------------------------------------------------------------ */
  /* Inlined VERBATIM from research/details-content.json (DRAFT, content writer).
     To update: replace the object below with the JSON file's contents. */
  var detailsData = {
    "sections": [
      {
        "id": "what-youre-agreeing-to",
        "title": "What you're agreeing to",
        "summary": "You're giving two permissions: one lets Tax Guardian, LLC view your IRS records, and one lets Tax Guardian share what it finds with Gen Digital Inc. (LifeLock).",
        "blocks": [
          {
            "type": "p",
            "text": "This page puts everything on one page. Every other section of the Details center goes deeper into one part of it."
          },
          {
            "type": "table",
            "head": [
              "",
              "Permission 1: IRS access",
              "Permission 2: Sharing with LifeLock"
            ],
            "rows": [
              [
                "What it does",
                "Lets Tax Guardian, LLC view your IRS tax records, read-only, using IRS Form 8821 (Tax Information Authorization).",
                "Lets Tax Guardian, LLC use your tax return information to monitor your IRS account, and share it with Gen Digital Inc., the company behind LifeLock."
              ],
              [
                "Who",
                "Tax Guardian, LLC, the designee named on the form.",
                "Tax Guardian, LLC shares with Gen Digital Inc. and the service providers acting on its behalf."
              ],
              [
                "What records or data",
                "IRS income tax records (Form 1040), separate assessment records (1040 SEP) and civil penalty records, for tax years 2025 through 2029.",
                "Your name, address, Social Security number, filing status, and data from your IRS account, return, and wage and income transcripts."
              ],
              [
                "Why",
                "To check your IRS records for signs of tax-related identity theft.",
                "So LifeLock can alert you, give you customer support, and help restore your identity if fraud is found."
              ],
              [
                "How long",
                "The form covers tax years 2025 through 2029. It stays on file at the IRS until it is revoked or replaced.",
                "Until November 28, 2029, or until you revoke your consent (in the LifeLock app) or cancel your LifeLock subscription."
              ],
              [
                "How to stop",
                "Revoke it with the IRS, or ask Tax Guardian. See \"How long it lasts, and how to stop it.\"",
                "In the LifeLock app [GEN TO CONFIRM: menu path, e.g. Settings > Tax monitoring], or by cancelling your LifeLock subscription."
              ]
            ]
          },
          {
            "type": "p",
            "text": "You sign with your typed name. Your typed name is your electronic signature, with the same legal effect as signing on paper."
          },
          {
            "type": "why",
            "title": "Why there are two permissions, not one",
            "text": "They are two different things, controlled by two different sets of rules. The Form 8821 is an IRS form. It tells the IRS who may see your records. It does not let anyone share those records with anyone else. Sharing with Gen Digital Inc. needs your separate, express permission. So we ask for each one clearly, and we tell you exactly what each one covers."
          },
          {
            "type": "why",
            "title": "Why we tell you all of this up front",
            "text": "This is your tax information. You should know who sees it, what they see, why, for how long, and how to stop it before you sign, not after. If anything here is unclear, you can stop and ask us first. Nothing is final until you sign."
          },
          {
            "type": "p",
            "text": "Two more things are worth knowing before you sign:"
          },
          {
            "type": "list",
            "items": [
              "Read-only. Tax Guardian, LLC can't file a return, change anything, make a payment, or talk to the IRS on your behalf.",
              "Signing this Form 8821 replaces other Forms 8821 you already have on file with the IRS, such as one you gave an accountant or a lender. See \"The Form 8821, line by line\" (Line 5) for what that means and what you can do."
            ]
          }
        ]
      },
      {
        "id": "records-we-check",
        "title": "The records we check, and why",
        "summary": "Every record on the list, what it is, what kind of fraud it can reveal, and our honest view of how useful it is.",
        "blocks": [
          {
            "type": "p",
            "text": "The IRS keeps records about your tax account and about money other people report paying you. When someone misuses your Social Security number for taxes, it usually leaves a trace in these records. That's what we look for."
          },
          {
            "type": "p",
            "text": "Most of the records below arrive on a few IRS reports called transcripts. A transcript is a computer printout of IRS records. It is not a copy of your tax return. We'll explain each transcript first, then each record type on the list."
          },
          {
            "type": "why",
            "title": "A note on tone",
            "text": "Something unexpected in your records doesn't always mean you've been a victim of identity theft. The IRS says the same thing about its own warning signs. Our job is to notice it and tell you, so you can check."
          },
          {
            "type": "table",
            "head": [
              "Record",
              "What it is",
              "What it can reveal",
              "Our honest take"
            ],
            "rows": [
              [
                "Account transcript",
                "The IRS's history of your account for a year: returns posted, tax assessed, payments, refunds, penalties and notices.",
                "A return you didn't file; a second return for the same year; a refund you didn't expect; a surprise balance or freeze; an IRS identity-theft marker.",
                "Strong signal"
              ],
              [
                "Return transcript",
                "Most line items from a tax return as it was filed.",
                "What a return filed without you claimed: income you never had, dependents you didn't claim, credits you didn't take.",
                "Strong signal"
              ],
              [
                "Record of account",
                "The account and return transcripts combined into one report.",
                "The same as both above; helps when a return was changed after it was filed.",
                "Strong, but overlaps the two above"
              ],
              [
                "Wage and income transcript",
                "Forms that employers, banks and others sent the IRS under your SSN, such as W-2s and 1099s.",
                "Income from employers or banks you don't know, which can mean someone is working or opening accounts with your SSN.",
                "Strong signal"
              ],
              [
                "Income (1040)",
                "The permission for your individual income tax account. It is what lets us get the transcripts above.",
                "All of the above.",
                "Strong, required"
              ],
              [
                "Separate assessment (1040 SEP)",
                "A separate account for your share of a joint tax bill that has been split between spouses.",
                "A balance from a joint return you didn't agree to.",
                "Medium: rare, but low cost to include"
              ],
              [
                "Civil penalty, Sec. 4980H (CIV PEN)",
                "IRS penalties not tied to one tax return. Sec. 4980H is a health-coverage payment for large employers.",
                "A penalty you've never heard of, which can mean a business was set up using your identity.",
                "Civil penalty: medium. The Sec. 4980H part: weak for individuals"
              ],
              [
                "Interest and dividends (1099-INT, 1099-DIV)",
                "Reports from banks and brokerages of interest or dividends paid to you.",
                "An account opened in your name at a bank you don't use.",
                "Medium to strong"
              ],
              [
                "Tuition (1098-T)",
                "A school's report of tuition billed or paid.",
                "Enrollment in your name at a school you didn't attend, or a false education credit.",
                "Medium"
              ],
              [
                "Student loan interest (1098-E)",
                "A lender's report of student loan interest paid.",
                "A student loan you never took out.",
                "Medium"
              ],
              [
                "Mortgage interest (1098)",
                "A lender's report of mortgage interest and related amounts.",
                "A home loan you don't recognize.",
                "Medium to weak: less common"
              ],
              [
                "Social Security earnings",
                "Your lifetime earnings record. It is kept by the Social Security Administration, not the IRS.",
                "Wages from employers you don't know.",
                "Weak as listed; see the note below"
              ],
              [
                "Retirement and health savings (5498, 1099-SA, 5498-SA)",
                "Reports of IRA and health savings account contributions and withdrawals.",
                "An account in your name you don't recognize, or withdrawals you didn't make.",
                "Weak: rarely a sign of identity theft"
              ],
              [
                "Gambling winnings (W-2G)",
                "A casino's or lottery's report of large winnings.",
                "Someone using your SSN to collect a prize.",
                "Medium"
              ]
            ]
          },
          {
            "type": "p",
            "text": "Here is each record in more detail."
          },
          {
            "type": "why",
            "title": "Account transcript: why we need it",
            "text": "This is the IRS's record of activity on your account. We check it for returns, refunds or balances you don't recognize, which can be early signs that someone is using your information. It is also the clearest way to check whether a call or letter saying \"you owe the IRS\" matches your real account. We can help you check whether an IRS bill is real; we can't promise to catch every scam."
          },
          {
            "type": "why",
            "title": "Return transcript: why we need it",
            "text": "This shows what was on a tax return filed under your Social Security number: filing status, income, credits and up to four dependents. If a return was filed without you, this helps show what it claimed. The IRS makes it available for the current year and the three years before."
          },
          {
            "type": "why",
            "title": "Record of account: why it's on the list",
            "text": "This combines your return and account records into one report, so changes made after a return was filed are easier to spot. Honest note: it overlaps the two transcripts above. It doesn't give us new kinds of information about you."
          },
          {
            "type": "why",
            "title": "Wage and income transcript: why we need it",
            "text": "Employers and banks report the money they pay you to the IRS. We look for income from places you don't know, which can mean someone is working or opening accounts with your Social Security number. This transcript is where most of the record types below actually appear. The IRS keeps it for the current year and the nine years before. Good to know: if someone else works using your SSN, the IRS says that by itself doesn't mean you owe more tax. We'll tell you what we see without assuming the worst."
          },
          {
            "type": "why",
            "title": "Income (1040): why we need it",
            "text": "This lets us view your federal income tax records, the main place where tax-related identity theft shows up. It is the entry on the Form 8821 that allows the transcripts above."
          },
          {
            "type": "why",
            "title": "Separate assessment (1040 SEP): why it's included",
            "text": "If a joint tax bill is ever split between spouses, the IRS keeps your share in a separate account. That can happen, for example, if someone files a joint return using your SSN as a \"spouse.\" Including it means a balance there won't go unnoticed. It's rare. We include it because it costs you nothing extra and closes a gap."
          },
          {
            "type": "why",
            "title": "Civil penalty (CIV PEN): why it's included",
            "text": "Some IRS penalties are kept separate from your tax return records, and the IRS says the \"1040\" entry alone doesn't cover them. Including them lets us alert you to a penalty you don't recognize. That can be a sign that someone set up a business using your identity. It also helps you check whether a penalty letter is real."
          },
          {
            "type": "why",
            "title": "Sec. 4980H: our honest assessment",
            "text": "Sec. 4980H is a health-coverage payment that applies only to large employers (50 or more full-time employees). It is recorded on a business's account, not on an individual's Social Security number. Most people will never have one, and we expect it to have little or no value for monitoring an individual. It appears on the form as written today."
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: why \"Sec. 4980H\" is listed on a consumer Form 8821, and whether it will stay. Research (irs-8821-and-forms.md A3) rates it weak for individuals.]"
          },
          {
            "type": "why",
            "title": "Interest and dividends (1099-INT, 1099-DIV): why we check",
            "text": "Banks report interest and dividends to the IRS. A report from a bank you don't use can mean an account was opened in your name."
          },
          {
            "type": "why",
            "title": "Tuition (1098-T): why we check",
            "text": "Colleges report tuition to the IRS. A form from a school you didn't attend can be a sign that someone used your identity to enroll or to claim a tax credit."
          },
          {
            "type": "why",
            "title": "Student loan interest (1098-E): why we check",
            "text": "Student loan companies report interest paid. A report for a loan you don't have can mean someone borrowed in your name."
          },
          {
            "type": "why",
            "title": "Mortgage interest (1098): why we check",
            "text": "Mortgage lenders report interest paid each year. A form for a loan you don't know about may be worth a closer look. Honest note: this is a less common sign than the others."
          },
          {
            "type": "why",
            "title": "Social Security earnings: our honest assessment",
            "text": "Your full lifetime earnings record is kept by the Social Security Administration (SSA), not the IRS, and an IRS Form 8821 doesn't give access to SSA records. The wage information we can check comes from the W-2s your employers send the IRS, which appear on your wage and income transcript. To see your full Social Security earnings record, visit ssa.gov."
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: what the \"Social Security earnings (SSA earnings records)\" item covers in practice, and whether the label will be changed to something like \"W-2 wages reported to the IRS\".]"
          },
          {
            "type": "why",
            "title": "Retirement and health savings (5498, 1099-SA, 5498-SA): our honest assessment",
            "text": "Retirement and health savings account providers report activity to the IRS. A report from a provider you don't use may be worth checking. Honest note: these are rarely a sign of identity theft. They're included because they arrive on the same wage and income transcript as everything else."
          },
          {
            "type": "why",
            "title": "Gambling winnings (W-2G): why we check",
            "text": "Casinos and lotteries report large winnings to the IRS. A report you don't recognize can mean someone used your Social Security number to collect a prize. It can also lead to an IRS notice saying your income doesn't match."
          },
          {
            "type": "p",
            "text": "Other forms on the wage and income transcript. That transcript also carries forms that aren't named on the list above, such as W-2s (wages), 1099-NEC and 1099-MISC (contract work), 1099-G (unemployment) and 1099-K (payment apps and card payments). The IRS's own warning signs name a W-2 or 1099 from an employer you didn't work for, and unemployment benefits you didn't get. These are some of the strongest signals there are."
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: whether Tax Guardian retrieves every form on the wage and income transcript or only selected forms, and whether the record list will be updated to name W-2 and 1099 forms.]"
          },
          {
            "type": "p",
            "text": "Payroll tax returns (Forms 940 and 941). The consent's definition of tax return information mentions payroll tax information (Forms 940/941). These are returns that businesses file under an employer ID number. A personal Form 8821 that lists Form 1040 doesn't cover a business's returns."
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: why Forms 940/941 appear in the consent's definition, and whether that wording will stay.]"
          },
          {
            "type": "why",
            "title": "A missing transcript can be a signal too",
            "text": "When the IRS puts an identity-theft marker on an account, some IRS channels stop sending certain transcripts. So if a record we normally get suddenly isn't available, we treat that as something worth looking into, not just a technical glitch."
          },
          {
            "type": "p",
            "text": "What we don't look at:"
          },
          {
            "type": "list",
            "items": [
              "Your state tax records. This form covers federal IRS records only.",
              "A copy of your actual tax return. The IRS says Form 8821 can't be used to request copies of returns. Transcripts show most line items, but they're not the return itself.",
              "Business tax returns filed under an employer ID number (EIN).",
              "Other kinds of federal tax, such as employment, estate, gift or excise tax, except as they show up in the records above.",
              "Tax years before 2025 or after 2029.",
              "Your Social Security Administration records directly.",
              "Your bank accounts. We see what banks report to the IRS, not your account activity."
            ]
          }
        ]
      },
      {
        "id": "who-can-see",
        "title": "Who can see your records",
        "summary": "Three parties are involved: Tax Guardian, LLC (including the named tax professional on your form), the IRS, and Gen Digital Inc. (LifeLock). Here's what each one does.",
        "blocks": [
          {
            "type": "table",
            "head": [
              "Who",
              "Role",
              "What they can see",
              "Named on"
            ],
            "rows": [
              [
                "Tax Guardian, LLC",
                "Designee on Form 8821. Runs the monitoring.",
                "Your IRS records listed on the form, for 2025 through 2029, read-only.",
                "Form 8821 and the consent"
              ],
              [
                "Travis W. Watkins (Tax Guardian, LLC)",
                "Named tax professional designee on Form 8821. Acts for Tax Guardian.",
                "The same records and years as Tax Guardian, read-only.",
                "Form 8821"
              ],
              [
                "The IRS",
                "Keeps your tax records and records the authorization.",
                "Already has your records. Learns who you've authorized.",
                "Form 8821 is filed with the IRS"
              ],
              [
                "Gen Digital Inc. (LifeLock)",
                "Receives information from Tax Guardian to alert you and help you.",
                "The data listed in the consent (see the next section).",
                "The consent"
              ]
            ]
          },
          {
            "type": "p",
            "text": "Tax Guardian, LLC"
          },
          {
            "type": "list",
            "items": [
              "Address: 2837 NW 58th Street, Oklahoma City, OK 73112-7002.",
              "CAF number: 0315-71442R. A CAF number is an ID the IRS gives to people and companies on its Centralized Authorization File, the IRS list of who taxpayers have authorized.",
              "Role: Tax Guardian is the company you are authorizing. It retrieves your IRS records, checks them for signs of identity theft, and sends what it finds to LifeLock so LifeLock can alert you.",
              "Tax Guardian, LLC does not prepare or file tax returns.",
              "Inside Tax Guardian, access is limited to staff and service providers with a need to know, who are bound by confidentiality obligations."
            ]
          },
          {
            "type": "p",
            "text": "Named tax professionals at Tax Guardian"
          },
          {
            "type": "p",
            "text": "Your Form 8821 may also list specific, named individual tax professionals at Tax Guardian, LLC, under whose professional designation your file is authorized. The IRS records every authorization on its Centralized Authorization File (CAF) against the CAF number of each designee. The IRS issues CAF numbers to firms and to individual tax professionals, so an authorization can be recorded under both the company and a named professional who works for it. A named professional acts for Tax Guardian, sees only the records and tax years listed on your form, and has the same read-only limits. They gain no other authority over your taxes."
          },
          {
            "type": "list",
            "items": [
              "Travis W. Watkins, Tax Guardian, LLC. CAF number 0303-39879R. PTIN P01485816 (a PTIN is the Preparer Tax Identification Number the IRS issues to paid tax professionals). Address: 2837 NW 58th Street, Oklahoma City, OK 73112-7002."
            ]
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: Travis W. Watkins's professional credential (e.g. CPA, EA, attorney) and title, and whether other named professionals may be added or substituted on future forms.]"
          },
          {
            "type": "p",
            "text": "The IRS"
          },
          {
            "type": "list",
            "items": [
              "The IRS already holds your tax records. Signing doesn't give the IRS anything new about your taxes.",
              "When the form is filed, the IRS records who you've authorized on its Centralized Authorization File.",
              "The IRS is a separate government agency. It isn't affiliated with Tax Guardian or LifeLock and doesn't endorse this service."
            ]
          },
          {
            "type": "p",
            "text": "Gen Digital Inc. (LifeLock)"
          },
          {
            "type": "list",
            "items": [
              "LifeLock is a brand of Gen Digital Inc. We name the company, not just the brand, because the company is the legal entity that receives your information.",
              "Gen Digital Inc. is not a designee on the Form 8821, so it can't get your records from the IRS directly. It receives information only from Tax Guardian, and only because you give permission in the consent.",
              "The consent also covers the service providers acting on Gen Digital Inc.'s behalf for the listed purposes."
            ]
          },
          {
            "type": "confirm",
            "text": "[GEN TO CONFIRM: which Gen Digital legal entity actually receives and processes the data (Gen Digital Inc. or a subsidiary), and who the \"service providers acting on their behalf\" are, at least by category.]"
          },
          {
            "type": "p",
            "text": "Service providers. Tax Guardian limits access to personnel and service providers with a need to know. One example: the Form 8821 has a box allowing records to be retrieved through an Intermediate Service Provider (see \"The Form 8821, line by line\")."
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: which service providers handle your IRS data for Tax Guardian (by name or category), including any Intermediate Service Provider.]"
          }
        ]
      },
      {
        "id": "what-gen-receives",
        "title": "What Gen Digital Inc. (LifeLock) receives, and why",
        "summary": "Exactly what Tax Guardian may share with Gen Digital Inc., the four purposes it's shared for, and what is still to be confirmed.",
        "blocks": [
          {
            "type": "p",
            "text": "How it starts. LifeLock already holds your name, address, date of birth and SSN from your membership. To set this up, LifeLock shares them with Tax Guardian. After that, Tax Guardian sends LifeLock alerts about what it finds in your IRS records."
          },
          {
            "type": "confirm",
            "text": "[DRAFT, client feedback round 1 (§0b.5): the reframed data flow above is new copy. Counsel to decide whether the full consent's data list changes to match.]"
          },          {
            "type": "p",
            "text": "If you agree, Tax Guardian, LLC may share the following with Gen Digital Inc. and the service providers acting on its behalf:"
          },
          {
            "type": "table",
            "head": [
              "Information",
              "Why it's shared"
            ],
            "rows": [
              [
                "Your name and address",
                "So LifeLock can match the findings to your LifeLock membership and contact you."
              ],
              [
                "Your Social Security number",
                "Tax records are organized by SSN. It's the most reliable way to make sure findings are matched to you and not someone with a similar name, and LifeLock needs it to help restore your identity if fraud is found."
              ],
              [
                "Your filing status",
                "It helps make sense of what's in your records, such as whether a joint return or a split joint bill involves you."
              ],
              [
                "IRS account, return, and wage and income transcript data for 2025 through 2029",
                "So LifeLock can alert you to what was found and help you deal with it."
              ]
            ]
          },
          {
            "type": "confirm",
            "text": "[TG/GEN TO CONFIRM: the plain-language \"why\" for each data item above, especially the SSN, and whether Gen receives full transcript data or only findings and alerts drawn from it.]"
          },
          {
            "type": "p",
            "text": "The four purposes, from the consent:"
          },
          {
            "type": "list",
            "items": [
              "Monitoring your IRS tax records for signs of identity theft, fraudulent or unauthorized filings, and other suspicious activity.",
              "Generating and delivering alerts, notifications and reports to you, including refund status, balance and payment changes, and audit, examination or collection notices.",
              "Supporting enrollment, identity verification, customer support, and identity restoration services if fraud is detected.",
              "Maintaining and improving the security and integrity of those services."
            ]
          },
          {
            "type": "why",
            "title": "Why LifeLock needs it at all",
            "text": "Tax Guardian can see the records, but LifeLock is the company you have a membership with. LifeLock is the one that alerts you, answers your questions, and works with you to restore your identity if something is wrong. Tax Guardian sharing what it finds is how the alert gets to you."
          },
          {
            "type": "p",
            "text": "One important sentence from the consent. The consent says: \"If you consent to this disclosure, federal law may not protect your tax return information from further use or distribution.\" In plain words: once your information is with Gen Digital Inc., the federal tax privacy rules that cover Tax Guardian may not follow it in the same way. Gen's own policies and other laws would apply."
          },
          {
            "type": "why",
            "title": "Why we point this sentence out",
            "text": "It's the kind of sentence people skim past, and it matters. We'd rather you read it here, explained, than find it later."
          },
          {
            "type": "p",
            "text": "What we don't yet know, and are asking Gen Digital to confirm:"
          },
          {
            "type": "confirm",
            "text": "[GEN TO CONFIRM: whether Gen Digital uses this information for anything beyond the four purposes above (for example marketing, product development, or combining it with other data).]"
          },
          {
            "type": "confirm",
            "text": "[GEN TO CONFIRM: how long Gen Digital keeps the information, and what happens to it when you revoke the consent or end your membership.]"
          },
          {
            "type": "confirm",
            "text": "[GEN TO CONFIRM: whether any of the information is stored or processed outside the United States.]"
          },
          {
            "type": "confirm",
            "text": "[GEN TO CONFIRM: whether Gen Digital shares or sells the information to anyone else, and how a member can ask Gen to delete it.]"
          },
          {
            "type": "confirm",
            "text": "[TG/GEN TO CONFIRM: when data is sent (for example once at the first check, then only when something changes, or on a schedule).]"
          }
        ]
      },
      {
        "id": "tax-years",
        "title": "Tax years: why 2025 through 2029",
        "summary": "The form covers the prior year (2025), the current year (2026) and the three future years the IRS allows (2027 to 2029).",
        "blocks": [
          {
            "type": "table",
            "head": [
              "Years",
              "Type",
              "Why they're included"
            ],
            "rows": [
              [
                "2025",
                "Prior year",
                "The most recent completed tax year. Its returns are filed in 2026, and activity can post to it at any time: a return filed in your name, a changed return, a new balance or penalty, or an identity-theft marker."
              ],
              [
                "2026",
                "Current year",
                "This is the year most new activity happens in."
              ],
              [
                "2027 to 2029",
                "Future years",
                "So monitoring can cover tax years that haven't started yet, without a new form for each year."
              ]
            ]
          },
          {
            "type": "why",
            "title": "Why include future years at all",
            "text": "Fraud often shows up when a new return is filed. Covering future years means the authorization doesn't run out just as the next tax season starts."
          },
          {
            "type": "why",
            "title": "The IRS limit on future years",
            "text": "The IRS records future years only up to three years past December 31 of the year it receives the form. For a form the IRS receives in 2026, that's 2029. That's why the range stops there. If a form lists more future years than that, the IRS won't record the extra ones."
          },
          {
            "type": "why",
            "title": "Listed years and available records",
            "text": "Listing a year doesn't mean every record exists for it yet. A tax year's records appear as returns and information returns for that year are filed and processed."
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: that starting at 2025 (the prior year only, no older years) is the intended scope going forward.]"
          },
          {
            "type": "p",
            "text": "Tax years versus how long the consent lasts. These are two different things. The tax years (2025 to 2029) are which years' records are covered. The consent's duration (three years from the date you sign) is how long Tax Guardian may use and share your information. The consent ends on November 28, 2029 at the latest, even though the form lists tax years that run through 2029."
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: why the consent lasts three years, and what happens to monitoring of the later tax years (such as 2029) when the three-year consent ends. Will members be asked to renew?]"
          }
        ]
      },
      {
        "id": "read-only",
        "title": "Read-only: what we can and can't do",
        "summary": "Form 8821 lets the named designee see your IRS records. It doesn't let anyone act for you.",
        "blocks": [
          {
            "type": "table",
            "head": [
              "We can",
              "We can't"
            ],
            "rows": [
              [
                "View the IRS records listed on the form, for 2025 through 2029.",
                "File a tax return in your name."
              ],
              [
                "Receive IRS transcripts about your account.",
                "Change or amend anything on your tax records."
              ],
              [
                "Check them for signs of identity theft.",
                "Make a payment or set up a payment plan."
              ],
              [
                "Share what we find with Gen Digital Inc. (LifeLock), if you agree.",
                "Talk to the IRS, or represent you, on your behalf."
              ],
              [
                "",
                "Receive, cash or redirect your refund."
              ],
              [
                "",
                "Sign anything for you or add someone else as a designee."
              ]
            ]
          },
          {
            "type": "p",
            "text": "Tax Guardian, LLC does not prepare or file tax returns."
          },
          {
            "type": "why",
            "title": "Why read-only is enough",
            "text": "Spotting identity theft only requires seeing the records. Doing anything about it with the IRS stays in your hands. If something is wrong, LifeLock helps you through the steps, and you stay in control of what is filed or said for you."
          },
          {
            "type": "p",
            "text": "Form 8821 compared with Form 2848"
          },
          {
            "type": "table",
            "head": [
              "",
              "Form 8821 (what you're signing)",
              "Form 2848 (power of attorney)"
            ],
            "rows": [
              [
                "Its name",
                "Tax Information Authorization",
                "Power of Attorney and Declaration of Representative"
              ],
              [
                "What it allows",
                "Seeing and receiving your tax information.",
                "Representing you before the IRS: talking, negotiating and signing for you."
              ],
              [
                "Who can be named",
                "Any person or company.",
                "Only certain professionals, such as attorneys, CPAs and enrolled agents."
              ],
              [
                "Can they act for you?",
                "No.",
                "Yes, within the limits on the form."
              ]
            ]
          },
          {
            "type": "why",
            "title": "Why we use the 8821 and not a power of attorney",
            "text": "We don't need to act for you, so we don't ask for that power. The 8821 is the narrower form. It also says so on its face: it isn't for authorizing someone to represent you."
          },
          {
            "type": "p",
            "text": "Your refund. A designee on Form 8821 can never endorse or cash a refund check or receive your refund by direct deposit."
          }
        ]
      },
      {
        "id": "form-8821-line-by-line",
        "title": "The Form 8821, line by line",
        "summary": "A plain-English walk through each line of the form you're signing, including the Intermediate Service Provider box and what Line 5 means for other authorizations you have.",
        "blocks": [
          {
            "type": "p",
            "text": "Form 8821 is an official IRS form, Tax Information Authorization (Rev. January 2021). It's two pages. You can open the filled-in form at any time with \"View Form 8821 (PDF).\" Here's what each part says."
          },
          {
            "type": "p",
            "text": "At the top. The form warns: \"Don't sign this form unless all applicable lines have been completed,\" and says it can't be used to request copies of your returns or to authorize someone to represent you. Your form is filled in completely before you sign; nothing is added afterward."
          },
          {
            "type": "table",
            "head": [
              "Line",
              "What it says on your form",
              "What it means"
            ],
            "rows": [
              [
                "1. Taxpayer information",
                "Your name, address and Social Security number (shown masked here as XXX-XX-1234).",
                "Identifies whose records are covered: yours only."
              ],
              [
                "2. Designee(s)",
                "Tax Guardian, LLC (CAF 0315-71442R), and Travis W. Watkins (CAF 0303-39879R, PTIN P01485816), both at 2837 NW 58th Street, Oklahoma City, OK 73112-7002.",
                "The company allowed to see your records, and the named Tax Guardian tax professional under whose IRS designation it is authorized. See \"Who can see your records\"."
              ],
              [
                "3. Tax information",
                "INCOME 1040; SEPARATE ASSESSMENT 1040 SEP; CIVIL PENALTY SEC 4980H CIV PEN; 2025 THROUGH 2029.",
                "Exactly which records and years the designee may see. See \"The records we check, and why.\""
              ],
              [
                "3. Intermediate Service Provider box",
                "Checked.",
                "Allows your records to be retrieved through an Intermediate Service Provider (explained below)."
              ],
              [
                "4. Specific use not recorded on the CAF",
                "Not checked.",
                "This box is for one-off uses, like a lender check. Ours is an ongoing authorization recorded on the IRS's Centralized Authorization File."
              ],
              [
                "5. Retention/revocation of prior authorizations",
                "Not checked.",
                "Signing replaces earlier Forms 8821 you have on file (explained below)."
              ],
              [
                "6. Taxpayer signature",
                "Your typed name and the date.",
                "Your signature. The IRS accepts a typed-name signature when the form is submitted online."
              ]
            ]
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: that Line 4 is unchecked, and whether the Line 2 box for sending copies of IRS notices to the designee is checked.]"
          },
          {
            "type": "why",
            "title": "Line 3: what an Intermediate Service Provider is",
            "text": "The IRS describes Intermediate Service Providers as privately owned companies offering software or services that a designee can use to retrieve, store and display your tax data. They are independent of the IRS. Without this box checked, a designee may only get your records directly from the IRS's own system. With it checked, they may also use an Intermediate Service Provider. It doesn't make the provider a designee, and it doesn't widen which records can be seen."
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: why the ISP box is checked and which provider is used (or whether Tax Guardian's own platform is the ISP).]"
          },
          {
            "type": "why",
            "title": "Line 5: signing replaces your other Forms 8821",
            "text": "The form says that unless the Line 5 box is checked (with a copy of the old form attached), the IRS will automatically revoke all prior tax information authorizations on file. On your form, Line 5 is not checked. So when this form is filed, any earlier Form 8821 you gave someone else, such as an accountant, tax preparer, lender or another monitoring service, will no longer be in effect."
          },
          {
            "type": "p",
            "text": "If you want to keep an existing authorization, such as your accountant's:"
          },
          {
            "type": "list",
            "items": [
              "Before you sign, check whether you've given anyone a Form 8821. If you're not sure, your accountant or preparer can tell you.",
              "On a paper form, you'd keep one by checking Line 5 and attaching a copy of the authorization you want to keep.",
              "After you sign, the other person can ask you to sign a new Form 8821 for them.",
              "Good to know: the same rule works both ways. If someone files a new Form 8821 for you later without checking Line 5, it would replace this one, and Tax Guardian's access would stop."
            ]
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: whether a signer can keep an existing Form 8821 in this flow (for example by contacting support before signing, or uploading a copy), and the exact steps to offer here.]"
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: that a Form 2848 power of attorney (for example one held by a CPA or enrolled agent) is not affected by Line 5, which on the form refers to prior tax information authorizations.]"
          },
          {
            "type": "why",
            "title": "Line 6: why you type your name",
            "text": "The IRS accepts a typed name in the signature block as an electronic signature, but only for forms submitted online. That's how this form is filed. Your name must be typed by you; it's never filled in for you."
          },
          {
            "type": "p",
            "text": "The form's own notice about your privacy. The IRS instructions for Form 8821 include a taxpayer notification. It says federal law limits how return information given under your consent may be used and re-shared, and that a recipient can face penalties, through a private lawsuit, for unauthorized access, other use, or re-sharing without your express permission or request."
          }
        ]
      },
      {
        "id": "how-long-and-how-to-stop",
        "title": "How long it lasts, and how to stop it",
        "summary": "The consent lasts until November 28, 2029, or until you revoke it in the LifeLock app or cancel your LifeLock subscription; the Form 8821 is revoked separately with the IRS.",
        "blocks": [
          {
            "type": "p",
            "text": "There are two things to stop, and they work a little differently."
          },
          {
            "type": "table",
            "head": [
              "",
              "The consent (use and sharing)",
              "The Form 8821 (IRS access)"
            ],
            "rows": [
              [
                "How long",
                "Until November 28, 2029, or until you revoke your consent (in the LifeLock app) or cancel your LifeLock subscription.",
                "Stays on file at the IRS until it's revoked, or replaced by a new Form 8821 that doesn't keep it."
              ],
              [
                "How to stop it",
                "In the LifeLock app [GEN TO CONFIRM: menu path, e.g. Settings > Tax monitoring], or by cancelling your LifeLock subscription.",
                "Send the IRS a revocation (steps below), or ask Tax Guardian."
              ],
              [
                "When it takes effect",
                "From then on. It doesn't undo use or sharing already done.",
                "From when the IRS processes it."
              ]
            ]
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: the revocation mailing address ZIP. The consent says 73102; the Form 8821 lists 2837 NW 58th Street as 73112-7002.]"
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: when you revoke the consent, does Tax Guardian also withdraw the Form 8821 at the IRS, and how quickly? Does monitoring and sharing with Gen stop immediately?]"
          },
          {
            "type": "p",
            "text": "To revoke the Form 8821 with the IRS yourself, the IRS instructions give two ways:"
          },
          {
            "type": "list",
            "items": [
              "If you have a copy of the form: write \"REVOKE\" across the top, sign and date it again below the original signature, and send it to the IRS office shown in the form instructions.",
              "If you don't have a copy: send the IRS a signed and dated letter saying you revoke the authorization, listing the designee's name and address (Tax Guardian, LLC, 2837 NW 58th Street, Oklahoma City, OK 73112-7002) and the tax matters and years, or saying \"revoke all years/periods.\""
            ]
          },
          {
            "type": "p",
            "text": "You can download your signed Form 8821 after signing, so you'll have the copy if you need it."
          },
          {
            "type": "why",
            "title": "What happens to information already shared",
            "text": "Revoking stops future use and sharing. As the consent says, revocation is prospective only and does not affect use or disclosure already made while your consent was in effect. Information Gen Digital Inc. already received is handled under Gen's own practices."
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: what Tax Guardian does with your records after revocation or expiry (keep, delete, and for how long).]"
          },
          {
            "type": "confirm",
            "text": "[GEN TO CONFIRM: what Gen Digital does with information it already received after you revoke, and how you can ask for it to be deleted.]"
          },
          {
            "type": "why",
            "title": "Why revoking is meant to be easy",
            "text": "Permission you can't take back isn't really permission. You don't need a reason, and stopping this doesn't require calling anyone."
          }
        ]
      },
      {
        "id": "how-we-protect",
        "title": "How we protect your information",
        "summary": "Tax Guardian uses administrative, technical and physical safeguards, and limits who can access your records.",
        "blocks": [
          {
            "type": "p",
            "text": "From the consent: Tax Guardian, LLC safeguards tax return information using appropriate administrative, technical, and physical controls, including encryption, access controls, and incident response, and limits access to personnel and service providers with a need to know, subject to confidentiality obligations."
          },
          {
            "type": "table",
            "head": [
              "Safeguard",
              "In plain words"
            ],
            "rows": [
              [
                "Administrative controls",
                "Policies and training about who may handle your information and how."
              ],
              [
                "Technical controls, including encryption",
                "Your information is scrambled so it can't be read without the right keys."
              ],
              [
                "Access controls",
                "Only people and systems that need your records can open them."
              ],
              [
                "Physical controls",
                "Protection for the places where systems and records are kept."
              ],
              [
                "Incident response",
                "A plan for spotting and dealing with a security problem."
              ],
              [
                "Need-to-know access with confidentiality obligations",
                "Staff and service providers see your records only if their job requires it, and they're bound to keep them confidential."
              ]
            ]
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: security specifics you're willing to publish, e.g. encryption in transit and at rest, independent audits or certifications (such as SOC 2), where data is hosted, and whether data stays in the US.]"
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: how long Tax Guardian keeps your IRS records, the identity-verification records and the signed authorization record.]"
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: how and when you would be told about a security incident affecting your information.]"
          },
          {
            "type": "why",
            "title": "Why we keep a record of your signing",
            "text": "We keep a copy of the completed Form 8821, the signing time and your identity-verification records. The IRS requires whoever submits an e-signed Form 8821 to keep records of how the signer's identity was checked, and the record proves the authorization really came from you."
          }
        ]
      },
      {
        "id": "your-rights",
        "title": "Your rights and who to contact",
        "summary": "Who to contact with a question, to stop this, or if you think your information was misused.",
        "blocks": [
          {
            "type": "table",
            "head": [
              "If you want to…",
              "Contact",
              "How"
            ],
            "rows": [
              [
                "Revoke your consent",
                "LifeLock",
                "In the LifeLock app [GEN TO CONFIRM: menu path, e.g. Settings > Tax monitoring], or by cancelling your LifeLock subscription."
              ],
              [
                "Ask Tax Guardian a question",
                "Tax Guardian, LLC",
                "support@taxguardian.com"
              ],
              [
                "Report that your tax information was used or shared improperly",
                "Treasury Inspector General for Tax Administration (TIGTA)",
                "1-800-366-4484, or complaints@tigta.treas.gov"
              ],
              [
                "Revoke the Form 8821 directly",
                "The IRS",
                "Follow the Form 8821 instructions (see \"How long it lasts, and how to stop it\")"
              ],
              [
                "Learn about tax-related identity theft from the IRS",
                "The IRS",
                "The IRS identity theft guide for individuals, at irs.gov"
              ],
              [
                "See your full Social Security earnings record",
                "Social Security Administration",
                "ssa.gov"
              ],
              [
                "Get help with a LifeLock alert",
                "LifeLock",
                "Through your LifeLock membership"
              ]
            ]
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: a Tax Guardian support phone number and hours, if any.]"
          },
          {
            "type": "confirm",
            "text": "[GEN TO CONFIRM: the LifeLock contact for questions about tax monitoring alerts and about Gen's handling of the data.]"
          },
          {
            "type": "why",
            "title": "What TIGTA is",
            "text": "TIGTA is an independent federal office that oversees the IRS and tax administration. The consent tells you that if you believe your tax return information has been disclosed or used improperly, in a way not allowed by law or without your permission, you may contact TIGTA. We include it because you should know where to go that isn't us."
          },
          {
            "type": "p",
            "text": "Your choices, in short:"
          },
          {
            "type": "list",
            "items": [
              "You can say no. Nothing is signed unless you sign it.",
              "You can ask questions before you sign.",
              "You can revoke the consent at any time in the LifeLock app.",
              "You can revoke the Form 8821 with the IRS at any time.",
              "You can get a free paper copy of any signed record, or download it."
            ]
          }
        ]
      },
      {
        "id": "signing-electronically",
        "title": "Signing electronically",
        "summary": "How typing your name works as your signature, and how to get a copy of what you signed.",
        "blocks": [
          {
            "type": "why",
            "title": "Why typing your name counts as signing",
            "text": "Federal law (the E-SIGN Act) generally gives electronic signatures the same effect as signing on paper, and the IRS accepts a typed name as a signature on Form 8821 when the form is submitted online. Your typed name is your electronic signature, with the same legal effect as signing on paper."
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: how to request a paper copy (email, mail, or in-app), so this section can say so.]"
          }
        ]
      },
      {
        "id": "identity-verification",
        "title": "Identity verification",
        "summary": "We confirmed it's really you before you sign, because the IRS requires it for forms signed online from a distance.",
        "blocks": [
          {
            "type": "p",
            "text": "Earlier, you verified your identity, for example with a photo ID and a selfie. You'll see this as \"Identity verified.\""
          },
          {
            "type": "why",
            "title": "Why we verified you",
            "text": "When someone signs a Form 8821 electronically and the company submitting it isn't in the room, the IRS requires that company to confirm that it checked the signer's identity. The IRS's steps include comparing a government photo ID with a selfie or video, recording your name, SSN, address and date of birth, and checking them against another document. This protects you: it stops someone else from signing a form for your records."
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: which identity-verification provider is used, what it collects (ID images, selfie), and how long those records are kept.]"
          }
        ]
      },
      {
        "id": "after-you-sign",
        "title": "What happens after you sign",
        "summary": "Your form goes to the IRS, the IRS records it, and monitoring starts once records are available.",
        "blocks": [
          {
            "type": "table",
            "head": [
              "Step",
              "What happens",
              "When"
            ],
            "rows": [
              [
                "1. Signed",
                "You get a confirmation with a reference number and time, and you can download your signed Form 8821 and a copy of the consent.",
                "Right away"
              ],
              [
                "2. Filed with the IRS",
                "Tax Guardian submits your e-signed Form 8821 to the IRS online. E-signed forms can only be submitted online.",
                "To be confirmed (see note below)"
              ],
              [
                "3. Recorded by the IRS",
                "The IRS processes the form and records the authorization.",
                "To be confirmed (see note below)"
              ],
              [
                "4. First check",
                "Tax Guardian retrieves your records and runs the first check.",
                "To be confirmed (see note below)"
              ],
              [
                "5. Ongoing monitoring",
                "Tax Guardian keeps checking your records.",
                "To be confirmed (see note below)"
              ],
              [
                "6. Alerts",
                "If something needs your attention, LifeLock alerts you and helps you with next steps.",
                "When something is found"
              ]
            ]
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM: the timeline above: when the form is submitted, typical IRS processing time, when the first check runs, how often records are checked, and whether members get a \"monitoring is active\" message.]"
          },
          {
            "type": "confirm",
            "text": "[TG/GEN TO CONFIRM: what happens if the IRS rejects or returns the form, and how the member is told.]"
          },
          {
            "type": "why",
            "title": "Why it isn't instant",
            "text": "The IRS has to process and record the authorization before anyone can retrieve your records. That's an IRS step we don't control."
          },
          {
            "type": "p",
            "text": "If nothing is found, that's good news. No alert means we didn't see anything that needed your attention."
          },
          {
            "type": "confirm",
            "text": "[GEN TO CONFIRM: whether members get periodic \"all clear\" updates or only alerts.]"
          }
        ]
      },
      {
        "id": "legal-documents",
        "title": "The legal documents",
        "summary": "The full consent and the Form 8821 are always available to read in full; this page explains where to find them.",
        "blocks": [
          {
            "type": "list",
            "items": [
              "The full consent: \"Consent to Use and Disclosure of Tax Return Information.\" Open \"Read the full consent\" to read it word for word. You can print it or save it.",
              "IRS Form 8821, filled in with your details. Open \"View Form 8821 (PDF)\" to see both pages, zoom in, or download it. After signing, you can download the signed copy."
            ]
          },
          {
            "type": "why",
            "title": "Why we summarize instead of showing the full text first",
            "text": "The full documents are precise but dense. The Details center explains them in plain words. The summaries never replace the documents: if a summary and a full document ever seem to differ, the full document is what you're agreeing to. Read whichever you prefer, or both."
          },
          {
            "type": "p",
            "text": "About the federal law named in the consent. The full consent includes a notice about 26 U.S.C. § 7216, a federal law about the use and disclosure of tax return information. It states that Tax Guardian, LLC does not prepare or file tax returns, and that to the extent § 7216 and its regulations apply, the document is intended to serve as your consent under them."
          }
        ]
      },
      {
        "id": "glossary",
        "title": "Words you'll see",
        "summary": "Short definitions of the terms used on the form and in these pages.",
        "blocks": [
          {
            "type": "table",
            "head": [
              "Term",
              "Meaning"
            ],
            "rows": [
              [
                "Form 8821",
                "Tax Information Authorization. An IRS form that lets a named designee see your tax records."
              ],
              [
                "Form 2848",
                "Power of Attorney. A different IRS form that lets a professional represent you. Not what you're signing."
              ],
              [
                "Designee",
                "A person or company you name on Form 8821 who may see your records."
              ],
              [
                "CAF / CAF number",
                "The IRS Centralized Authorization File, its list of who taxpayers have authorized; and the ID number it gives each designee."
              ],
              [
                "Transcript",
                "An IRS printout of records about your account or income. Not a copy of your return."
              ],
              [
                "Intermediate Service Provider",
                "A private company whose software a designee may use to retrieve and display your IRS records."
              ],
              [
                "Tax return information",
                "As the consent defines it: any information furnished or derived from your tax returns or obtained from the IRS, for the periods you authorize."
              ],
              [
                "Revocation",
                "Taking back your permission."
              ],
              [
                "TIGTA",
                "Treasury Inspector General for Tax Administration, an independent federal office that oversees tax administration."
              ],
              [
                "Gen Digital Inc.",
                "The company that owns the LifeLock brand."
              ]
            ]
          }
        ]
      },
      {
        "id": "faq",
        "title": "Frequently asked questions",
        "summary": "Direct answers to the questions careful people ask before signing.",
        "blocks": [
          {
            "type": "faq",
            "q": "Can you file a return in my name?",
            "a": "No. Form 8821 only lets the designee see your records. It doesn't let anyone file, change or sign anything for you. Tax Guardian, LLC does not prepare or file tax returns."
          },
          {
            "type": "faq",
            "q": "Is this the same as giving power of attorney?",
            "a": "No. Power of attorney is a different IRS form (Form 2848) that lets a professional represent you. Form 8821 only allows viewing your tax information. It says so on the form itself."
          },
          {
            "type": "faq",
            "q": "Will this affect my refund?",
            "a": "The form gives no one the power to change your return or touch your refund. A designee on Form 8821 can never cash your refund check or receive your refund by direct deposit."
          },
          {
            "type": "faq",
            "q": "Can you talk to the IRS for me?",
            "a": "No. Form 8821 doesn't let anyone speak for you or represent you. If something is wrong, LifeLock helps you with the steps, and you stay in control."
          },
          {
            "type": "faq",
            "q": "Does LifeLock see my whole return?",
            "a": "Not your actual return. The consent allows Tax Guardian to share your name, address, SSN, filing status, and data from your IRS account, return, and wage and income transcripts. A return transcript does include most line items from a filed return, so we won't pretend it's nothing. We're confirming exactly how much of that transcript data Gen receives."
          },
          {
            "type": "faq",
            "q": "Why do you need my Social Security number?",
            "a": "The IRS organizes tax records by Social Security number, so it's how the records are found and matched to you. It's also listed in the consent as information shared with Gen Digital Inc., so findings are matched to you and LifeLock can help restore your identity if needed."
          },
          {
            "type": "faq",
            "q": "What if I say no?",
            "a": "Then nothing is signed, nothing is filed with the IRS, and nothing is shared. You won't get IRS tax monitoring. You can come back and turn it on later."
          },
          {
            "type": "faq",
            "q": "Can I see the form?",
            "a": "Yes, any time. Open \"View Form 8821 (PDF)\" to see the filled-in form, page by page, and download it. After signing you can download the signed copy."
          },
          {
            "type": "faq",
            "q": "Will my accountant lose access?",
            "a": "Possibly. If your accountant or anyone else has a Form 8821 on file for you, signing this one replaces it, because Line 5 isn't checked. A power of attorney (Form 2848) is a different form. If you want to keep an accountant's 8821, talk to them, or to us, before you sign. See \"The Form 8821, line by line.\""
          },
          {
            "type": "faq",
            "q": "Who is Gen Digital Inc.?",
            "a": "It's the company behind LifeLock. We name the company because it's the legal entity that receives the information."
          },
          {
            "type": "faq",
            "q": "Can Gen Digital get my records from the IRS directly?",
            "a": "No. Gen Digital Inc. isn't a designee on the form. It receives only what Tax Guardian shares under your consent."
          },
          {
            "type": "faq",
            "q": "Does the IRS know about this?",
            "a": "Yes. The form is filed with the IRS, which records who you've authorized. The IRS isn't affiliated with Tax Guardian or LifeLock."
          },
          {
            "type": "faq",
            "q": "Why 2025 through 2029?",
            "a": "2025 is the prior year and 2026 the current year; fraud can post to either at any time. 2027 to 2029 are future years, so coverage doesn't lapse just as a new tax season starts. The IRS doesn't record future years more than three years past the year it receives the form, which is why it stops at 2029."
          },
          {
            "type": "faq",
            "q": "How long does this last?",
            "a": "The consent lasts until November 28, 2029, or until you revoke it in the LifeLock app or cancel your LifeLock subscription, whichever comes first. The Form 8821 stays on file with the IRS until it's revoked or replaced."
          },
          {
            "type": "faq",
            "q": "How do I stop it?",
            "a": "In the LifeLock app. [GEN TO CONFIRM: menu path, e.g. Settings > Tax monitoring > Turn off.] Cancelling your LifeLock subscription also ends the consent. You can also revoke the Form 8821 directly with the IRS."
          },
          {
            "type": "faq",
            "q": "If I stop, do you delete what you already shared?",
            "a": "Revoking stops future use and sharing. It doesn't undo what was already used or shared while your consent was in effect. We're confirming what Tax Guardian and Gen Digital do with information already held."
          },
          {
            "type": "faq",
            "q": "Is my information safe?",
            "a": "Tax Guardian uses administrative, technical and physical controls, including encryption, access controls and incident response, and only staff and service providers with a need to know can access your records."
          },
          {
            "type": "faq",
            "q": "Will this affect my credit?",
            "a": "This authorization is about your IRS tax records. It isn't a credit application, and the IRS isn't a credit bureau."
          },
          {
            "type": "faq",
            "q": "Does this include my state taxes?",
            "a": "No. It covers federal IRS records only."
          },
          {
            "type": "faq",
            "q": "Why do you check things like tuition or gambling forms?",
            "a": "Because a form from a school, lender or casino you've never dealt with can be a sign that someone used your SSN. We've rated each record honestly in \"The records we check, and why,\" including the ones that are weaker signals."
          },
          {
            "type": "faq",
            "q": "I'm married and file jointly. Does this cover my spouse?",
            "a": "No. This form covers your records only. The IRS requires each spouse to sign a separate Form 8821."
          },
          {
            "type": "faq",
            "q": "Why did I have to verify my identity?",
            "a": "The IRS requires the company submitting an e-signed Form 8821 to confirm it checked the signer's identity. It protects you from someone signing for your records."
          },
          {
            "type": "faq",
            "q": "Is my typed name really a signature?",
            "a": "Yes. Your typed name is your electronic signature, with the same legal effect as signing on paper. The IRS accepts typed-name signatures on Form 8821 when it's submitted online."
          },
          {
            "type": "faq",
            "q": "What if something is found?",
            "a": "LifeLock alerts you, explains what was found, and helps you with next steps, including identity restoration if fraud is detected."
          },
          {
            "type": "faq",
            "q": "Who do I contact if I think my information was misused?",
            "a": "You can contact Tax Guardian at support@taxguardian.com, and you can contact TIGTA, the Treasury Inspector General for Tax Administration, at 1-800-366-4484 or complaints@tigta.treas.gov."
          },
          {
            "type": "confirm",
            "text": "[GEN TO CONFIRM for \"What if I say no?\": that declining does not change the rest of the member's LifeLock plan, and how to turn monitoring on later.]"
          },
          {
            "type": "confirm",
            "text": "[TG TO CONFIRM for \"Will this affect my credit?\": that neither Tax Guardian nor Gen uses this data in any credit-related way.]"
          }
        ]
      }
    ]
  };

  /* Kit embeds appended to sections (kept separate so the JSON stays droppable). */
  var detailsEmbeds = {
    'legal-documents': [{ type: 'form8821' }, { type: 'full-consent' }]
  };
  detailsData.sections.forEach(function (sec) {
    if (detailsEmbeds[sec.id]) sec.blocks = sec.blocks.concat(detailsEmbeds[sec.id]);
  });

  var details = {
    status: 'DRAFT: research/details-content.json. "confirm" blocks are open questions for reviewers.',
    title: 'Every detail',
    intro: 'Everything about this authorization, and why each part is there. Take your time: reading this doesn\'t change anything you agree to.',
    sections: detailsData.sections,
    /* Short deep-link keys -> section ids. Kit.openDetails('records') etc. */
    aliases: {
      overview: 'what-youre-agreeing-to', agreeing: 'what-youre-agreeing-to',
      records: 'records-we-check', parties: 'who-can-see', who: 'who-can-see',
      gen: 'what-gen-receives', recipient: 'what-gen-receives', data: 'what-gen-receives',
      years: 'tax-years', 'read-only': 'read-only', readonly: 'read-only',
      form: 'form-8821-line-by-line', line5: 'form-8821-line-by-line', isp: 'form-8821-line-by-line',
      duration: 'how-long-and-how-to-stop', revoke: 'how-long-and-how-to-stop',
      security: 'how-we-protect', rights: 'your-rights', tigta: 'your-rights',
      esign: 'signing-electronically', identity: 'identity-verification',
      after: 'after-you-sign', legal: 'legal-documents', glossary: 'glossary', faq: 'faq'
    }
  };

  /* ------------------------------------------------------------------------
     6. Shared DRAFT UX COPY used by kit components. Options may override.
     ------------------------------------------------------------------------ */
  var ui = {
    status: 'DRAFT UX COPY',
    cobrand: { feature: 'IRS Tax Monitoring', poweredBy: 'powered by' },
    securedSession: 'Secured session',
    identityVerified: 'Identity verified',
    errors: {
      summaryTitle: 'Before you sign, please fix the following:',
      summaryTitleOne: 'Before you sign, please fix this:',
      signatureEmpty: 'Type your full legal name to sign.',
      signatureOneWord: 'Type your full legal name, including your first and last name.',
      checkbox: 'Check this box to continue, or choose Not now.',
      network: 'We couldn\'t reach Tax Guardian to finish signing. Nothing was lost: your choices and typed name are still here. Check your connection and try again.'
    },
    signature: {
      label: 'Type your full legal name to sign',
      placeholder: 'Type your full legal name',
      dateLabel: 'Date',
      attestation: currentAffirmations.signatureAttestation /* verbatim from current app */
    },
    records: {
      title: 'Records we\'ll check, and why',
      intro: 'Your Form 8821 lets Tax Guardian request these IRS records for ' + YEARS + '. Each one can show a different sign that someone is using your identity.',
      whyLabel: 'Why we check this',
      readOnly: 'Read-only. Tax Guardian can\'t file or change anything with the IRS.'
    },
    viewer: {
      title: 'IRS Form 8821',
      subtitleUnsigned: 'The form you\'re signing, filled in with your details',
      subtitleSigned: 'Your signed form',
      download: 'Download PDF',
      fit: 'Fit',
      actual: '100%',
      page: 'Page'
    },
    fullConsent: { title: 'Full consent document', print: 'Print or save' },
    esign: {
      title: 'Electronic records terms',
      intro: 'Before you sign electronically, please review these terms.'
    },
    notNow: {
      title: 'Turn on IRS Tax Monitoring later?',
      body: 'Nothing will be shared and no form will be filed. Your LifeLock plan keeps working as it does today. You can turn on IRS Tax Monitoring any time from your dashboard.',
      confirm: 'Not now',
      cancel: 'Go back'
    },
    signing: 'Signing…',
    toastSigned: 'Signed. IRS Tax Monitoring is turning on.',
    detailsEntry: { title: 'See every detail', sub: 'Every record, party and term, and why it\'s there' },
    whyLink: 'More information',
    backToSigning: 'Back to signing'
  };

  window.CONTENT = {
    facts: facts,
    fullConsent: fullConsent,
    currentAffirmations: currentAffirmations,
    esignPoints: esignPoints,
    revProc: revProc,
    transcriptTypes: transcriptTypes,
    records: records,
    recordsOutOfScope: recordsOutOfScope,
    whyLifeLock: whyLifeLock,
    form8821Summary: form8821Summary,
    genData: genData,
    keyTerms: keyTerms,
    details: details,
    ui: ui
  };
})();
