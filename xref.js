/* ORacle — shared cross-reference layer.
   Each app sets window.__ORACLE_APP = 'preop' | 'proc' | 'peds' | 'ob' before loading this.
   Procedures self-drives off its URL #id hash. Step apps (preop/peds) call window.XREF.notify(key, stageEl). */
(function(){
  if (window.__XREF_LOADED) return; window.__XREF_LOADED = 1;
  var APP = window.__ORACLE_APP; if (!APP) return;
  var NAMES = {preop:'Pre-op', proc:'Procedures', peds:'Peds dosing', ob:'OB anesthesia'};

  // ---- approved shared-topic registry ----
  var REG = [
    // A. crisis / intraop
    {t:'Malignant hyperthermia', preop:'rf-mh', proc:'anesthesia-essentials-malignant-hyperthermia', peds:'em-mh'},
    {t:'LAST (local anesthetic toxicity)', preop:'la-root', proc:'anesthesia-essentials-last', peds:'em-last'},
    {t:'Anaphylaxis', proc:'anesthesia-essentials-anaphylaxis', peds:'em-anaphylaxis'},
    {t:'Laryngospasm', proc:'anesthesia-essentials-laryngospasm-dmv', peds:'em-laryngospasm'},
    {t:'Hyperkalemia', preop:'em-hyperK', peds:'em-hyperk'},
    {t:'Massive hemorrhage / MTP', proc:'anesthesia-essentials-blood-management', peds:'em-hemorrhage'},
    {t:'Cardiac arrest (ACLS / PALS)', proc:'anesthesia-essentials-intraop-acls', peds:'em-pals'},
    // B. pre-op comorbidity ↔ procedures reference
    {t:'Severe aortic stenosis', preop:'rf-severeAS', proc:'anesthesia-essentials-aortic-stenosis'},
    {t:'Pulmonary hypertension', preop:'rf-phtn', proc:'anesthesia-essentials-pulmonary-hypertension'},
    {t:'Difficult airway', preop:'rf-difficultAirway', proc:'anesthesia-essentials-adult-difficult-airway'},
    {t:'Mediastinal mass', preop:'rf-mediastinal', proc:'mediastinal-mass'},
    {t:'Tracheal stenosis', preop:'rf-trachealStenosis', proc:'tracheal-resection'},
    {t:'CIED (pacemaker / ICD)', preop:'cv-cied', proc:'anesthesia-essentials-cied'},
    {t:'Recent MI / perioperative ischemia', preop:'rf-recentMI', proc:'anesthesia-essentials-perioperative-myocardial-ischemia'},
    {t:'Cardiac risk stratification', preop:'cv-root', proc:'anesthesia-essentials-cardiac-risk-stratification'},
    {t:'LVAD / heart failure', preop:'rf-lvad', proc:'anesthesia-essentials-heart-failure'},
    {t:'Anticoagulation & neuraxial', preop:'ac-root', proc:'anesthesia-essentials-neuraxial-anticoagulation'},
    {t:'Aspiration / RSI', preop:'aw-aspirationRisk', proc:'anesthesia-essentials-pulmonary-aspiration', peds:'b-rsi'},
    {t:'GLP-1 & aspiration', preop:'aw-glp1', proc:'anesthesia-essentials-glp1-aspiration'},
    {t:'Adult perioperative glucose & insulin', preop:'dm-hyperG', proc:'anesthesia-essentials-glucose-insulin'},
    {t:'SGLT2 inhibitors', preop:'dm-sglt2', proc:'anesthesia-essentials-sglt2'},
    {t:'PONV', preop:'risk-ponv', proc:'anesthesia-essentials-ponv', peds:'cat-antiemetics'},
    {t:'Frailty / geriatric', preop:'risk-cfs', proc:'anesthesia-essentials-geriatric'},
    {t:'OSA / STOP-Bang', preop:'risk-stopbang', proc:'anesthesia-essentials-osa'},
    {t:'Stress-dose steroids', preop:'oth-steroids', proc:'anesthesia-essentials-adrenal-steroids'},
    {t:'Biologics / RA', preop:'oth-biologics', proc:'anesthesia-essentials-rheumatoid-arthritis'},
    {t:'Buprenorphine / chronic opioid', preop:'sub-bupe', proc:'anesthesia-essentials-buprenorphine-methadone'},
    {t:'Alcohol / substance use', preop:'sub-alcohol', proc:'anesthesia-essentials-substance-use'},
    {t:'Pseudocholinesterase deficiency', preop:'rf-pche', proc:'anesthesia-essentials-neuromuscular-blockade'},
    {t:'Neuromuscular block & reversal', proc:'anesthesia-essentials-neuromuscular-blockade',peds:'cat-reversal'},
    {t:'Liver disease', preop:'liv-risk', proc:'anesthesia-essentials-liver-disease'},
    // C. peds
    {t:'Local anesthetic max dose', preop:'la-calc', proc:'anesthesia-essentials-local-anesthetic-pharmacology', peds:'cat-la'},
    // D. obstetric-specific routes (not pediatric dosing)
    {"t":"Labor analgesia","ob":"labor","proc":"anesthesia-essentials-labor-analgesia"},
    {"t":"Neuraxial technique","ob":"labor","proc":"anesthesia-essentials-neuraxial"},
    {"t":"Breakthrough labor pain","ob":"breakthrough","proc":"anesthesia-essentials-labor-analgesia"},
    {"t":"Local anesthetic redosing","ob":"breakthrough","preop":"la-redose"},
    {t:'LA redosing / continuous catheters', ob:'labor', preop:'la-redose'},
    {t:'LA redosing / continuous catheters', preop:'la-redose', proc:'anesthesia-essentials-neuraxial'},
    {t:'LA redosing / continuous catheters', preop:'la-redose', proc:'anesthesia-essentials-local-anesthetic-pharmacology'},
    {t:'LA redosing / continuous catheters', preop:'la-redose', proc:'shoulder-arm-surgery'},
    {t:'LA redosing / continuous catheters', preop:'la-redose', proc:'esophagectomy'},
    {t:'LA redosing / continuous catheters', preop:'la-redose', proc:'knee-surgery-orthopedic'},
    {"t":"Local anesthetic mixtures","ob":"breakthrough","preop":"la-mix"},
    {"t":"Cesarean spinal","ob":"spinal","proc":"cesarean-obstetric"},
    {"t":"Spinal anesthesia","ob":"spinal","proc":"anesthesia-essentials-spinal-anesthesia"},
    {"t":"Obstetric hypotension","ob":"hypotension","proc":"anesthesia-essentials-vasopressors-inotropes"},
    {"t":"Epidural conversion","ob":"conversion","preop":"la-redose","proc":"cesarean-obstetric"},
    {"t":"Obstetric GA / aspiration","ob":"general","preop":"aw-aspirationRisk","proc":"anesthesia-essentials-pulmonary-aspiration"},
    {"t":"RSI","ob":"general","preop":"aw-rsi","proc":"anesthesia-essentials-neuromuscular-blockade"},
    {"t":"Awareness","ob":"general","proc":"anesthesia-essentials-awareness"},
    {"t":"OB antibiotic prophylaxis","ob":"general","preop":"abx-obgyn"},
    {"t":"OB hemorrhage","ob":"hemorrhage","preop":"lab-ts","proc":"anesthesia-essentials-blood-management"},
    {"t":"Uterotonics","ob":"hemorrhage","preop":"lab-coags","proc":"anesthesia-essentials-tocolytics-uterotonics"},
    {"t":"OB neuraxial safety","ob":"neuraxial-safety","preop":"lab-cbc","proc":"anesthesia-essentials-ob-neuraxial-safety"},
    {"t":"Neuraxial anticoagulation","ob":"neuraxial-safety","preop":"ac-cath","proc":"anesthesia-essentials-neuraxial-anticoagulation"},
    {"t":"LMWH","ob":"neuraxial-safety","preop":"ac-lmwh"},
    {"t":"UFH","ob":"neuraxial-safety","preop":"ac-ufh"},
    {"t":"Preeclampsia","ob":"preeclampsia","proc":"anesthesia-essentials-preeclampsia"},
    {"t":"PDPH","ob":"pdph","proc":"anesthesia-essentials-pdph"},
    {"t":"Postpartum analgesia","ob":"postpartum","preop":"oth-bf","proc":"anesthesia-essentials-tap-block"},
    {"t":"PONV","ob":"postpartum","preop":"risk-ponv"},
    {"t":"Postpartum neurologic symptoms","ob":"postpartum-neuro","proc":"anesthesia-essentials-ob-neuraxial-safety"},
    {"t":"Postpartum tubal ligation","ob":"postpartum-procedures","proc":"postpartum-tubal-ligation"},
    {"t":"Postpartum uterine procedures","ob":"postpartum-procedures","proc":"minor-uterine-procedures"},
    {"t":"High spinal","ob":"high-spinal","proc":"anesthesia-essentials-spinal-anesthesia"},
    {"t":"Maternal LAST","ob":"last","preop":"la-toxicity","proc":"anesthesia-essentials-last"},
    {"t":"Maternal cardiac arrest","ob":"maternal-arrest","proc":"anesthesia-essentials-maternal-arrest"},
    {"t":"Obesity in pregnancy","ob":"obesity","proc":"anesthesia-essentials-obesity"},
    {"t":"Sleep apnea in pregnancy","ob":"obesity","preop":"risk-stopbang","proc":"anesthesia-essentials-osa"},
    {"t":"Aortic stenosis","ob":"cardiac","proc":"anesthesia-essentials-aortic-stenosis"},
    {"t":"Mitral stenosis","ob":"cardiac","proc":"anesthesia-essentials-mitral-stenosis"},
    {"t":"Pulmonary hypertension","ob":"cardiac","proc":"anesthesia-essentials-pulmonary-hypertension"},
    {"t":"Heart failure","ob":"cardiac","proc":"anesthesia-essentials-heart-failure"},
    {"t":"Uterine relaxation","ob":"uterine-relaxation","proc":"anesthesia-essentials-tocolytics-uterotonics"},
    {"t":"Amniotic fluid embolism","ob":"afe","proc":"anesthesia-essentials-amniotic-fluid-embolism"},
    {"t":"Obstetric failed airway","ob":"failed-airway","preop":"rf-difficultAirway","proc":"anesthesia-essentials-adult-difficult-airway"},
    {"t":"Supraglottic airway","ob":"failed-airway","proc":"anesthesia-essentials-supraglottic-airways"}
  ];
  // procedures pediatric cards that get a one-way "Peds dosing ↗" affordance
  var PEDS_CARDS = ['pediatric-airway-ent','pediatric-neonatal-general-thoracic','pediatric-ophthalmology','congenital-cardiac-surgery','pediatric-neurosurgery','pediatric-craniofacial-cleft','pediatric-remote-radiation-cath-ecmo'];

  var byAnchor = {};
  REG.forEach(function(r){ if (r[APP]) (byAnchor[r[APP]] = byAnchor[r[APP]] || []).push(r); });

  function targetsFor(rows){
    var out = [], seen = {};
    rows.forEach(function(r){
      ['preop','proc','peds','ob'].forEach(function(a){
        if (a !== APP && r[a]) { var k=a+'#'+r[a]; if(!seen[k]){seen[k]=1; out.push({app:a, hash:r[a], topic:r.t});} }
      });
    });
    return out;
  }
  function standalone(t){ var paths={preop:'preop',proc:'procedures',peds:'peds',ob:'ob'}; location.href='../'+paths[t.app]+'/index.html'+(t.hash?'#'+t.hash:''); }
  function jump(t, originTopic){
    var origin = NAMES[APP] + (originTopic ? ' · ' + originTopic : '');
    try {
      if (window.parent && window.parent !== window && window.parent.ORACLE) {
        window.parent.ORACLE.jump({app:t.app, hash:t.hash}, origin);
      } else { standalone(t); }
    } catch(e) { standalone(t); }
  }
  function buildBar(rows, opts){
    var tgs = rows ? targetsFor(rows) : [];
    if (opts && opts.pedsCard && APP==='proc') {
      if (!tgs.some(function(x){return x.app==='peds';})) tgs.push({app:'peds', hash:'', topic:'Peds dosing'});
    }
    if (!tgs.length) return null;
    var topic = (rows && rows[0]) ? rows[0].t : (opts&&opts.pedsCard?'Pediatric case':'');
    var bar = document.createElement('div'); bar.className = 'oracle-xref';
    var lbl = document.createElement('span'); lbl.className='ox-lbl'; lbl.textContent='↗ Also in'; bar.appendChild(lbl);
    tgs.forEach(function(t){
      var b = document.createElement('button'); b.className = 'ox-chip ox-' + t.app; b.type='button';
      b.textContent = NAMES[t.app] + ' · ' + t.topic; b.title = 'Open “' + t.topic + '” in ' + NAMES[t.app];
      b.addEventListener('click', function(ev){ ev.preventDefault(); ev.stopPropagation(); jump(t, topic); });
      bar.appendChild(b);
    });
    return bar;
  }
  function placeBar(container, rows, opts, sig){
    if (!container) return;
    // idempotency guard — avoids MutationObserver feedback loops
    if (container.getAttribute('data-xref-sig') === sig && container.querySelector(':scope > .oracle-xref')) return;
    container.setAttribute('data-xref-sig', sig || '');
    var existing = container.querySelector(':scope > .oracle-xref');
    if (existing) existing.remove();
    var bar = buildBar(rows, opts); if (!bar) return;
    container.insertBefore(bar, container.firstChild);
  }

  // ---- styles ----
  var s = document.createElement('style');
  s.textContent =
    '.oracle-xref{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 14px;padding:8px 0;border-bottom:1px dashed #e2dcd2}'+
    '.oracle-xref .ox-lbl{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#6b645c}'+
    '.oracle-xref .ox-chip{appearance:none;cursor:pointer;border:1px solid #d8d0c4;background:#fffdf9;border-radius:999px;padding:5px 12px;font:500 12.5px/1 "IBM Plex Sans",system-ui,sans-serif;color:#23201d}'+
    '.oracle-xref .ox-chip:before{content:"↗ ";opacity:.7}'+
    '.oracle-xref .ox-chip:hover{border-color:#2f6f6a;color:#2f6f6a;background:#f3f7f6}'+
    '.oracle-xref .ox-proc:hover{border-color:#6b2737;color:#6b2737;background:#f8f2f2}'+
    '.oracle-xref .ox-peds:hover{border-color:#9a7b29;color:#9a7b29;background:#f8f5ec}'+
    '.src-link{color:#2f6f6a;text-decoration:underline;text-underline-offset:2px;overflow-wrap:anywhere}';
  (document.head||document.documentElement).appendChild(s);

  // ---- source links ----
  // Turns addresses, DOI, PMID and PMC numbers in a source line into links, and links named
  // guidelines, papers and OpenAnesthesia summaries whose address was checked. Wording is kept.
  // Textbooks and anything unclear stay as plain text.
  var DOI='https://doi.org/', PM='https://pubmed.ncbi.nlm.nih.gov/', PMC='https://pmc.ncbi.nlm.nih.gov/articles/', OA='https://www.openanesthesia.org/keywords/';
  var A24 = DOI+'10.1161/CIR.0000000000001285', AWY = DOI+'10.1097/ALN.0000000000004002', DASU = 'https://das.uk.com/guidelines/das_intubation_guidelines/';
  var NICE = 'https://www.nice.org.uk/guidance/ng45/resources/routine-preoperative-tests-for-elective-surgery-pdf-1837454508997';
  var CIRC = 'https://www.aabb.org/docs/default-source/default-document-library/resources/circular-of-information-watermark.pdf';
  var PALS = 'https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-PALS-CA-250123.pdf';
  var SPC = 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-and-pediatric-special-circumstances-of-resuscitation';
  var VALVE = DOI+'10.1161/CIR.0000000000000923';
  var NAMED = [
    [/2024 AHA\/ACC(?:\/ACS)?(?: NCS| multisociety perioperative cardiovascular guideline| perioperative(?: cardiovascular)? guideline| Perioperative Cardiovascular Management for Noncardiac Surgery guideline)?/, A24],
    [/Detsky JAMA 2019/, DOI+'10.1001/jama.2018.21413'],
    [/Roth Cochrane 2018/, PMC+'PMC6404686/'],
    [/Lewis Cochrane 2022/, PMC+'PMC8978307/'],
    [/DAS 2025(?: Guidelines)?/, DASU],
    [/ASA Difficult Airway(?: Algorithm)? 2022|(?:2022 ASA|ASA 2022)(?: Difficult Airway Practice Guidelines)?/, AWY],
    [/OAA\/DAS obstetric airway guidance/, 'https://das.uk.com/guidelines/obstetric_airway_guidelines_2015/'],
    [/Tait Anesthesiology 2001/, DOI+'10.1097/00000542-200108000-00008'],
    [/von Ungern-Sternberg Lancet 2010/, DOI+'10.1016/S0140-6736(10)61193-2'],
    [/ESC 2022(?: NCS)?/, DOI+'10.1093/eurheartj/ehac270'],
    [/ESC\/ERS 2022/, DOI+'10.1093/eurheartj/ehac237'],
    [/Fielding-Singh Anesthesiology 2025/, PMC+'PMC12908404/'],
    [/2023 ASA Joshi modular update/, DOI+'10.1097/ALN.0000000000004381'],
    [/2017 ASA fasting guidelines/, DOI+'10.1097/ALN.0000000000001452'],
    [/Perlas Anesth Analg 2013/, DOI+'10.1213/ANE.0b013e318274fc19'],
    [/van de Putte BJA 2014/, DOI+'10.1093/bja/aeu151'],
    [/NICE 2016/, NICE],
    [/2012 ASA Practice Advisory|ASA 2012 Practice Advisory/, DOI+'10.1097/ALN.0b013e31823c1067'],
    [/ACCP 2022|2022 CHEST perioperative antithrombotic guideline/, DOI+'10.1016/j.chest.2022.07.025'],
    [/FDA safety communication Dec 18, 2025/, 'https://www.fda.gov/vaccines-blood-biologics/safety-availability-biologics/update-safety-andexxa'],
    [/Federal Register 2026-24603/, 'https://www.federalregister.gov/d/2026-24603'],
    [/ACC 2020 bleeding pathway/, DOI+'10.1016/j.jacc.2020.04.053'],
    [/RE-VERSE AD/, DOI+'10.1056/NEJMoa1707278'],
    [/Douketis (?:&|&amp;) Spyropoulos, JAMA 2024/, DOI+'10.1001/jama.2024.12708'],
    [/BRIDGE trial NEJM 2015/, PMC+'PMC4931686/'],
    [/ASRA 2025/, DOI+'10.1136/rapm-2024-105766'],
    [/ADA Standards 2027 §16/, DOI+'10.2337/dc27-S016'],
    [/SAMBA 2024/, DOI+'10.1213/ANE.0000000000006791'],
    [/SAMBA 2021/, 'https://samba.memberclicks.net/assets/docs/SAMBA_Statements/SAMBA_Statement_IV-Breast-Surg.pdf'],
    [/ANZCA PG18 Appendix 1 \(2023\)/, 'https://www.anzca.edu.au/resources/professional-documents/professional-document-appendix-topics/appendix-1-pg18(a).pdf'],
    [/Wijeysundera Lancet 2018/, DOI+'10.1016/S0140-6736(18)31131-0'],
    [/Lee Circulation 1999/, DOI+'10.1161/01.CIR.100.10.1043'],
    [/ACG 2025 \(Mahmud\)/, DOI+'10.14309/ajg.0000000000003616'],
    [/ASRA \+ Pain consensus 2021/, DOI+'10.1136/rapm-2021-103007'],
    [/ASA Physical Status Classification System/, 'https://www.asahq.org/standards-and-practice-parameters/statement-on-asa-physical-status-classification-system'],
    [/ASHP\/IDSA\/SIS\/SHEA 2013(?: guidelines)?/, 'https://www.ashp.org/-/media/assets/policy-guidelines/docs/therapeutic-guidelines/therapeutic-guidelines-antimicrobial-prophylaxis-surgery.pdf'],
    [/AHA 2007 \(last updated 2021\)/, DOI+'10.1161/CIR.0000000000000969'],
    [/ESE\/Endocrine Society 2024/, PMC+'PMC11180513/'],
    [/ACR\/AAHKS 2022(?: Guideline)?/, DOI+'10.1002/acr.24893'],
    [/ASA Statement on Resuming Breastfeeding after Anesthesia/, 'https://www.asahq.org/standards-and-practice-parameters/statement-on-resuming-breastfeeding-after-anesthesia'],
    [/ASH 2019/, PMC+'PMC6963238/'],
    [/SPAQI Consensus, Mayo Clin Proc 2021|SPAQI 2021/, DOI+'10.1016/j.mayocp.2020.08.016'],
    // peds
    [/AHA\/AAP 2025 arrest algorithm/, PALS],
    [/^AHA\/AAP 2025$/, 'https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-PALS-Bradycardia-250121.pdf'],
    [/2025 AHA CPR\/ECC Guidelines/, 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/algorithms'],
    [/AHA 2025 special circumstances(?: of Resuscitation)?/i, SPC],
    [/Fifth Consensus PONV(?: Guidelines?)?/i, DOI+'10.1213/ANE.0000000000007816'],
    [/UCSF acute new-onset hypoglycemia pathway/, 'https://medconnection.ucsfbenioffchildrens.org/hypoglycemia-in-children'],
    [/RCH hyperkalemia guideline/, 'https://www.rch.org.au/clinicalguide/guideline_index/hyperkalaemia/'],
    [/ANZAAG\/ANZCA 2022/, 'https://www.anzca.edu.au/resources/professional-documents/endorsed-guidelines/anaphylaxis-guideline-2022.pdf'],
    [/^MHAUS(?=:)|MHAUS treatment guidance/, 'https://www.mhaus.org/healthcare-professionals/managing-a-crisis/'],
    [/AABB Circular of Information/, CIRC],
    [/ANECTINE (?:US )?label/, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=0b990f84-9515-44bd-a97d-a97bbead065c'],
    // procedures
    [/ASA 2023 Practice Guidelines for Monitoring and Antagonism of Neuromuscular Blockade/, DOI+'10.1097/ALN.0000000000004379'],
    [/2013 ASA Practice Advisory for the Prevention and Management of Operating Room Fires/, DOI+'10.1097/ALN.0b013e31827773d2'],
    [/2018 ASRA\/AAPM\/ASA consensus/, PMC+'PMC6023582/'],
    [/SOAP 2014 consensus/, DOI+'10.1213/ANE.0000000000000171'],
    [/Leffert\/SOAP 2018/, DOI+'10.1213/ANE.0000000000002530'],
    [/SOAP 2019 sugammadex statement/, 'https://www.soap.org/assets/docs/SOAP_Statement_Sugammadex_During_Pregnancy_Lactation_APPROVED.pdf'],
    [/2019 SOAP neuraxial-morphine monitoring consensus statement/, 'https://www.soap.org/assets/COE/SOAP%20Consensus%20Statement%20Neuraxial%20Opioids%202019.pdf'],
    [/Uppal multisociety 2023/, DOI+'10.1136/rapm-2023-104817'],
    [/ACC\/AHA valvular guideline \(Otto et al, Circulation 2021\)/, VALVE],
    [/HRS\/ASA 2011 consensus(?: statement)?/, 'https://www.hrsonline.org/wp-content/uploads/2025/02/2011-HRS_ASA-Perioperative-Management_FullText.pdf'],
    [/2020 ASA practice advisory(?: on perioperative management of CIEDs)?/, DOI+'10.1097/ALN.0000000000002821'],
    [/2023 ACC\/AHA\/ACCP\/HRS AF guideline/, PMC+'PMC11095842/'],
    [/INVICTUS \(Connolly et al, NEJM 2022\)/, DOI+'10.1056/NEJMoa2209051'],
    [/2022 AHA\/ACC\/HFSA heart-failure guideline/, DOI+'10.1161/CIR.0000000000001063'],
    [/Fourth Universal Definition of MI/, DOI+'10.1161/CIR.0000000000000617']
  ];
  // OpenAnesthesia summaries: address is the title in lower case with hyphens, except these.
  var OA_ODD = {
    'Optimizing PEEP':'optimizing-positive-end-expiratory-pressure',
    'Double-Lumen Endotracheal Tubes':'double-lumen-endotracheal-tubes-for-one-lung-ventilation',
    'Hyponatremia and TURP Syndrome':'hyponatermia-and-transurethral-resection-of-prostate-syndrome',
    'Antiphospholipid Syndrome: Management in Labor':'aba_antiphospholipid_synd_-_mgmt_in_labor',
    'ECT Anesthetic Considerations':'electroconvulsive-therapy-anesthetic-considerations',
    'Opioids: Lung first pass':'opioids_lung_first_pass',
    'Airway Assessment: Coexisting Disease':'airway_assessment_coexisting_disease',
    'Part 2: Associated Comorbidities and Medical Management':'mitral-regurgitation-part-2-associated-comorbidities-and-medical-management',
    'Part 3: Surgical Management and Hemodynamic Considerations':'mitral-regurgitation-part-3-surgical-management-and-hemodynamic-considerations'
  };
  // Quoted titles with no single matching page on the site: leave as text.
  var OA_SKIP = ['Postpartum Hemorrhage','Anesthetic Considerations After Heart Transplantation','Regional Anesthesia in Cardiac Surgery: An Overview of Fascial Plane Chest Wall Blocks,'];
  // Titles written without quotation marks.
  var OA_BARE = ['Cerebral Vasospasm','Moyamoya Disease','Anesthesia for Awake Craniotomy','Brainstem Manipulation During Surgery','Venous Air Embolism','Acute Subdural Hematoma','Anesthesia for Pituitary Surgery','Anesthetic Considerations for Deep Brain Stimulation','Spine Surgery: Special Considerations','Spinal Cord Injury','Cerebral Oximetry and Near Infrared Spectroscopy','Anesthesia for Orthopedic Surgeries','Awake Fiberoptic Intubation','Methyl Methacrylate Complications and Bone Cement Implantation Syndrome','Fat Embolism','Monitored Anesthesia Care','Bladder Point-of-Care Ultrasound','Tranexamic Acid in Trauma','Trauma-Induced Coagulopathy','Ultrasound in Trauma','Anesthesia for Abdominal Trauma'];
  function oaUrl(t){
    if (OA_SKIP.indexOf(t) !== -1) return '';
    return OA + (OA_ODD[t] || t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')) + '/';
  }
  function link(url, text){ return '<a class="src-link" href="' + url.replace(/&(?!amp;)/g,'&amp;') + '" target="_blank" rel="noopener noreferrer">' + text + '</a>'; }
  function trimUrl(u){
    var m; while ((m = /[.,;:]$/.exec(u)) || (/\)$/.test(u) && u.split(')').length > u.split('(').length)) u = u.slice(0,-1);
    return u;
  }
  function find(text, re, make, out){
    var g = new RegExp(re.source, 'g' + (re.ignoreCase ? 'i' : '')), m;
    while ((m = g.exec(text))) { var r = make(m); if (r) out.push({at:m.index, len:r.len || m[0].length, html:r.html}); if (!m[0]) g.lastIndex++; }
  }
  function linkText(text, oa, addressesOnly){
    var hits = [];
    find(text, /https?:\/\/[^\s<>"'`]+/, function(m){ if (text.slice(m.index - 2, m.index) === '](') return; /* markdown link, handled by the page */ var u = trimUrl(m[0]); return {len:u.length, html:link(u, u.replace(/^https?:\/\/(www\.)?/,''))}; }, hits);
    find(text, /\bdoi:? ?(10\.\d{4,}\/[^\s<>"'`]+)/i, function(m){ var d = trimUrl(m[1]), n = m[0].length - (m[1].length - d.length); return {len:n, html:link(DOI + d, m[0].slice(0,n))}; }, hits);
    find(text, /\bPMIDs?:? ?\d{6,8}(?:(?:, | and |, and )\d{6,8})*/, function(m){ return {html:m[0].replace(/\d{6,8}/g, function(n){ return link(PM + n + '/', n); })}; }, hits);
    find(text, /\bPMC\d{6,8}\b/, function(m){ return {html:link(PMC + m[0] + '/', m[0])}; }, hits);
    if (!addressesOnly) NAMED.forEach(function(r){ find(text, r[0], function(m){ return {html:link(r[1], m[0])}; }, hits); });
    if (oa) {
      find(text, /(['‘])([A-Z][^'’]{5,120}?)(['’])(?![a-z])/, function(m){ var u = oaUrl(m[2]); return u && {html:m[1] + link(u, m[2]) + m[3]}; }, hits);
      OA_BARE.forEach(function(t){ find(text, new RegExp(t.replace(/[-:.]/g,'\\$&')), function(){ return {html:link(oaUrl(t), t)}; }, hits); });
      find(text, /(Aneurysmal Subarachnoid Hemorrhage Parts )1([–-])2/, function(m){ return {html:m[1] + link(OA + 'aneurysmal-subarachnoid-hemorrhage-part-1-epidemiology-pathophysiology-diagnosis-cardiac-complications/', '1') + m[2] + link(OA + 'aneurysmal-subarachnoid-hemorrhage-part-2-management-and-anesthetic-considerations/', '2')}; }, hits);
      find(text, /Methyl Methacrylate \/ Bone Cement Implantation Syndrome/, function(m){ return {html:link(oaUrl('Methyl Methacrylate Complications and Bone Cement Implantation Syndrome'), m[0])}; }, hits);
      find(text, /Adult Liver Transplantation: Anesthetic (?:&|&amp;) Surgical Considerations/, function(m){ return {html:link(OA + 'adult-liver-transplantation-anesthetic-considerations/', m[0])}; }, hits);
    }
    hits.sort(function(a,b){ return a.at - b.at || b.len - a.len; });
    var o = '', p = 0;
    hits.forEach(function(h){ if (h.at < p) return; o += text.slice(p, h.at) + h.html; p = h.at + h.len; });
    return o + text.slice(p);
  }
  // addressesOnly: for clinical text, link only addresses and reference numbers already written there.
  window.ORACLE_SRC = function(html, addressesOnly){
    if (typeof html !== 'string' || !html) return html;
    var oa = !addressesOnly && /OpenAnesthesia|\bOA\b/.test(html);
    // Existing links and tags pass through untouched.
    return html.split(/(<a\b[\s\S]*?<\/a>|<[^>]+>)/i).map(function(s, i){ return i % 2 ? s : linkText(s, oa, addressesOnly); }).join('');
  };

  // ---- drivers ----
  if (APP === 'proc') {
    var run = function(){
      var id = (location.hash||'').replace(/^#/,'').split('?')[0];
      if (!id) return;
      var head = document.querySelector('.proc-head'); if (!head) return;
      var rows = byAnchor[id]; var pedsCard = PEDS_CARDS.indexOf(id) !== -1;
      if (rows || pedsCard) placeBar(head, rows, {pedsCard:pedsCard}, id+(pedsCard?'+p':''));
    };
    var t=null; var sched=function(){ clearTimeout(t); t=setTimeout(run,60); };
    var startProc = function(){
      try { new MutationObserver(sched).observe(document.getElementById('content')||document.body, {childList:true, subtree:true}); } catch(e){}
      window.addEventListener('hashchange', sched); sched();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startProc); else startProc();
  } else {
    // step apps drive us
    window.XREF = {
      notify: function(key, stageEl){
        if (!stageEl) stageEl = document.getElementById('stage');
        if (!stageEl) return;
        var rows = key ? byAnchor[key] : null;
        if (rows) placeBar(stageEl, rows, {}, key);
        else { stageEl.setAttribute('data-xref-sig',''); var ex = stageEl.querySelector(':scope > .oracle-xref'); if (ex) ex.remove(); }
      }
    };
  }
})();
