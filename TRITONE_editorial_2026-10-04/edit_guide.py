from pathlib import Path
from bs4 import BeautifulSoup
import json,re,hashlib,math
ROOT=Path(r"C:\m1frame_build")
OUT=ROOT/"TRITONE_editorial_2026-10-04"
s=BeautifulSoup((OUT/"before_editorial.html").read_text(encoding="utf-8"),"html.parser")
changes=[]
def frag(x): return BeautifulSoup(x,"html.parser")
def replace(node,html):
    nodes=list(frag(html).contents)
    for n in nodes: node.insert_before(n)
    node.decompose()
def para(starts,html):
    found=[p for p in s.find_all("p") if p.get_text(" ",strip=True).startswith(starts)]
    if not found: found=[p for p in s.find_all("div",class_="callout") if p.get_text(" ",strip=True).startswith(starts)]
    assert len(found)==1,(starts,len(found))
    replace(found[0],"<p>"+html+"</p>")
    changes.append(starts)
def cut(starts):
    found=[p for p in s.find_all("p") if p.get_text(" ",strip=True).startswith(starts)]
    if not found: found=[p for p in s.find_all("div",class_="callout") if p.get_text(" ",strip=True).startswith(starts)]
    assert len(found)==1,(starts,len(found))
    found[0].decompose();changes.append("Removed duplicate: "+starts)
def block(title):
    h=next(h for h in s.find_all("h3") if h.get_text(strip=True)==title)
    for n in list(h.next_siblings):
        if getattr(n,"name",None) in ("h2","h3"): break
        n.extract()
    h.decompose();changes.append("Consolidated: "+title)
def after_heading(title,html):
    h=next(h for h in s.find_all(["h2","h3"]) if h.get_text(strip=True)==title)
    h.insert_after(frag(html))
nav=str(s.find("nav"))
s.find("aside").decompose()
replace(s.header,"""<header><p class="edition">TRITONE / Research design / 4 October 2026</p><h1>Living cells.<br>Measured responses.<br>Testable predictions.</h1><p class="lead">A proposed benchtop instrument for controlling drug exposure, measuring living-cell responses and testing whether models predict those responses.</p><p>Start with transport across an epithelial barrier. Add molecular assays and faster computation when they answer a defined question.</p><p class="status"><strong>Current evidence:</strong> research proposal plus tested software and circuit simulations. Wet-lab performance and the rebuilt physical board remain unverified. <a href="TRITONE_reaudit_2026-10-03/RESULTS.md">Executed checks</a> · <a href="TRITONE_evidence_register_2026-10-03.md">Source access</a> · <a href="TRITONE_editorial_2026-10-04/README.md">Editorial record</a></p>"""+nav+"</header>")
sec=s.find(id="search")
legend=str(sec.find("div",class_="row"))
replace(sec,"""<section id="search"><h2>1. Evidence and search scope</h2><p>This review combines primary papers, author manuscripts and official records on organ chips, molecular prediction, automated experiments and computing hardware. Searches ran from 1–4 October 2026; older method papers remain where they supply the relevant control or calculation. The final pass rechecked RNA export, batch controls, imaging baselines and FDA terminology.</p><p>The 89 references are a targeted literature review. Full text and supplementary methods were not available for every paper; the <a href="TRITONE_evidence_register_2026-10-03.md">source-access register</a> records that limitation. Evidence labels below apply to the reported study. TRITONE designs and decision thresholds require local experiments.</p>"""+legend+"</section>")
para("Proposed product statement:","TRITONE would deliver controlled interventions to living cultures, collect selected molecular and functional measurements, and compare them with predictions saved before the experiment.")
para("Imagine a sealed, replaceable", "A replaceable culture cartridge sits under a microscope, connected to fluid delivery, sensors, sample collection and a host computer. Begin with a dish or multiwell plate; use a perfused chip when the question requires flow or a tissue interface. Replace the cartridge and wetted path between appropriate campaigns.")
para("The product must reduce", "Measure the product's value through operator time, valid-run yield, reproducibility, prediction error and cost per valid experiment. The output is a concentration–response report with tissue-health measurements, selected mechanism tests and a traceable experiment record.")
cut("The long-range ambition")
s.find(id="product").find("div",class_="picture").decompose()
s.find(id="product").find("div",class_="row").decompose()
para("Yes—substantial pieces", "Existing systems already combine cell culture, sensing, automation and computation. The table identifies relevant precedents and what each can contribute to TRITONE's design.")
s.find(id="prior").find("div",class_="callout").decompose()
cut("Priority groups to study:")
para("Compare exposure knowledge", "Compare prospective prediction, exposure measurement, molecular/function linkage, reproducibility and complete workflow cost. Use matched biology and analytical coverage. Literature overlap establishes neither product superiority nor patent novelty.")
s.find(id="evidence").find("div",class_="callout").decompose()
block("Additional findings incorporated on 3 October")
para("Development sequence:", "<strong>Sequence:</strong> combine live function with targeted terminal assays; then test same-sample registration. Add a live-RNA method when temporal molecular information is necessary. Sequencing turnaround determines when the result can enter a prediction.")
block("A stronger molecular demonstration")
para("Use compartment mass balances", "Model inflow, outflow, compartment transfer, sampling, material uptake/release and measured metabolism. Use a spatial solver when mixing tests reject a well-mixed approximation. Molecular assays constrain selected states or parameters.")
para("Use the conserved-quantity accounting", "Use the <a href='#exposure-contract'>accounting definitions below</a>. For causal interpretation, compare the intervention with appropriate controls and, where feasible, an independent intervention or rescue. Qualify specificity in the chosen cell model.")
para("Do not impute missing molecular assays", "Keep measured and imputed values distinct. An imputed molecular assay cannot independently validate the model that supplied it.")
para("Make hardware experimentation", "Use a stable acquisition interface and replaceable compute module. Record workloads, build candidates and compare their replay and board measurements. Install accepted releases between campaigns and retain the previous version for rollback.")
para("The workspace contains", "The local <code>tritone_v2</code> tree is the intended successor to <code>tritone_complete</code>, whose RTL is a pre-fix snapshot. The arithmetic correction below passed software and RTL/SPI tests. Remote-repository equivalence, synthesis, routing and flashed-board identity still need checking.")
para("The earlier 12-bit implementation", "Sixteen products of −128 × −1 sum to +2048. The old 12-bit path wrapped this to −2048. The local v2.2 candidate widens the array and internal top-level bus to 13 bits and updates the numerical model, identification and verifier.")
para("Correction to the earlier integration warning:", "<strong>Wire format:</strong> SPI already carries signed 16-bit words. The 13-bit internal correction changes neither commands, payload length nor response offset. The array bus and sign extension must use the same width.")
para("The following priorities are engineering judgments", "These are proposed research priorities. Integrate a device branch after it shows a measured system advantage and has a practical fabrication or supply route.")
cut("Collect measured transfer curves")
cut("Zero DSP count does not establish efficiency:")
para("Give each model a declared", "Specify each model's inputs, outputs, supported conditions and acceptance test. Link scientific claims to source data. Keep instrument operating limits independent of model-generated actions.")
para("Proposed statistical contract:", "<strong>Study design:</strong> use the <a href='#confirmation-detail'>confirmation rules</a> for endpoints, margins, independent units and missing results. The model comparisons below define the required baselines and holdouts.")
para("Two promotion gates:", "Evaluate the scientific model first, then whether acceleration preserves its decisions and uncertainty. Freeze both versions for each confirmation campaign.")
cut("The previously quoted")
block("First experiment a scientist could care about")
block("Confirmation rules")
cut("R0–R5 are the controlling")
para("Obtain quotations for chip/cartridge supply", "Obtain quotations for cartridges, culture, assays, engineering, packaging and fabrication. Record unit cost, units per attempted run, repeat rate, operator hours, turnaround, maintenance and service life. Compare workflows at matched scientific coverage. ASIC break-even is incremental NRE divided by positive per-unit lifecycle savings, including yield, packaging, test, support and redesign risk. Nonpositive savings give no finite break-even volume.")
block("Dependencies and resources that now control progression")
s.find(id="roadmap").append(frag("<p>Later disease modules can draw on the 2026 IBD-chip study when selecting added cell types and mechanical conditions. Each addition needs its own controls. <a href='#s74'>[74]</a></p>"))
para("These are technically relevant groups", "These groups have relevant published work. Collaboration availability, interfaces and access terms must be checked directly.")
cut("Positioning:")
block("First 30 days: convert the proposal into executable work")
# Restore the useful work-package table removed with that duplicated month-long plan.
original=BeautifulSoup((OUT/"before_editorial.html").read_text(encoding="utf-8"),"html.parser")
actions=s.find(id="actions")
actions.h2.insert_after(frag(str(original.find(id="actions").find("div",class_="tablewrap"))))
cut("The development decision:")
para("Emulate reported submitting", "Emulate announced submission of its Liver-Chip full qualification package in September 2026. Submission does not establish an FDA qualification decision. <a href='#s26'>[26]</a>")
para("FDA issued a March", "FDA's March 2026 NAM guidance remains a draft. Its September terminology update does not mandate a method or change evidentiary standards. Neither qualifies TRITONE. The 2023 computational-credibility guidance concerns medical devices and supplies only a structural reference here. <a href='#s23'>[23]</a> <a href='#s24'>[24]</a> <a href='#s25'>[25]</a>")
para("Correction to prior-literature handling:", "<strong>Published correction:</strong> Ewart's 2023 correction changes spheroid specificity in Table 5 from 100% to 67%. Use the corrected comparison, and distinguish thresholds selected on evaluation data from prospective tests. <a href='#s67'>[67]</a>")
cut("Completion status of this revision:")
para("Original references reviewed", "89 linked sources. Literature checks ran through 4 October 2026. The notes identify experimental, simulated, preprint, manufacturer and institutional evidence; the access register records reading depth.")
replace(s.footer,"<footer>TRITONE · Research design, 4 October 2026. <a href='TRITONE_correction_log_2026-10-03.md'>Scientific correction log</a> · <a href='TRITONE_editorial_2026-10-04/README.md'>Editorial changes and final search</a></footer>")
# Plain headings; retain every existing target ID.
headings={"2. What a pharmacologist should get":"2. Instrument and first use case","What makes it worth owning":"Product measures","Version-one decision and claim boundary":"First release scope","3. Who has already built parts of this?":"3. Existing systems and research","5. What “gene → protein → biology” requires":"5. Linking molecular measurements to function","6. The missing experiments—and how to close them":"6. Experiments and measurement methods","7. An instrument that can improve its own hardware":"7. Acquisition and compute architecture","8. The hardware improvement loop: a reproducible experiment":"8. Comparing hardware designs","10. AI and mathematical models: a falsifiable hierarchy":"10. Models, baselines and prediction tests","Neural operators: earn their place":"When to test a neural operator","Update the model candidates and the questions they answer":"2026 model results and evaluation tasks","Make the acceptance decision operational":"Confirmation analysis","12. A staged route to the final product":"12. Release plan and dependencies","What “final product” means in an acceptance demonstration":"End-to-end acceptance demonstration","13. Where to look for collaborators and competing approaches":"13. Potential collaborators","14. What we should do next":"14. Work packages and confirmation records","2026 evidence: a more concrete implementation route":"2026 CNT circuit demonstration"}
for h in s.find_all(["h2","h3"]):
    if h.get_text(strip=True) in headings: h.string=headings[h.get_text(strip=True)]
# Remove repeated contrastive claims in the prior-art table without changing evidence type.
subs={"These are product claims, not proof of universal biological prediction.":"Manufacturer claims.","A robot optimizing a protocol does not thereby explain all cellular mechanisms.":"Its endpoint was protocol optimization.","It is a programme commitment, not a finished universal cell simulator.":"Programme announcement.","This is an announced development programme, not a completed equivalent of TRITONE.":"Programme announcement.","These methods expand the ambition while preserving what each instrument actually observes.":"","A particularly direct academic hardware precedent. Integration and continuous sensing are established research areas.":"A direct precedent for sensor integration and continuous monitoring."}
for t in list(s.find_all(string=True)):
    if t.parent.name in ("style","script"): continue
    new=str(t)
    for a,b in subs.items(): new=new.replace(a,b)
    if new!=str(t):t.replace_with(new)
# Design: #182c40 ink, #17658d fluid, #24745d cells, #a4522a warning,
# #dbe5ea rules, #ffffff paper. System sans, tabular values, single-column notebook.
css="""
:root{--bg:#fff;--ink:#182c40;--soft:#43596b;--blue:#17658d;--green:#24745d;--orange:#a4522a;--line:#dbe5ea}
body{font-family:Segoe UI,Arial,sans-serif;font-size:17px;line-height:1.65;background:#fff}
main{max-width:1040px;padding:36px 32px 80px}header{border-top:6px solid var(--ink);padding-top:18px}h1{font-size:clamp(2.3rem,6vw,4rem);letter-spacing:-.045em;line-height:1.05;margin:28px 0}h2{font-size:1.65rem;margin-top:64px;border-bottom:1px solid var(--ink)}h3{font-size:1.13rem;margin-top:28px}p,li{max-width:78ch}.lead{font-size:1.25rem;max-width:62ch}.edition{font-size:.86rem;color:var(--soft)}.status{border-left:3px solid var(--blue);padding-left:16px;font-size:.94rem}
.panel,.picture,.phase,.callout{box-shadow:none;border-radius:0}.callout{background:#f4f8fa}.chip,.step{border-radius:0;box-shadow:none}.row{gap:12px}.step{min-height:0;background:#f5f8fa!important;border:0;border-top:3px solid var(--line)}nav{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--line);margin:28px 0}nav a{border:0;border-bottom:1px solid var(--line);border-radius:0;padding:8px 2px;background:none}table{font-variant-numeric:tabular-nums}td,th{border:0;border-bottom:1px solid var(--line);padding:12px 10px}th{background:#eef4f7}pre{color:var(--ink);background:#f0f5f7;border-radius:0;border-left:3px solid var(--blue)}.formula{padding:18px;background:#f0f5f7;font-variant-numeric:tabular-nums}figure{margin:30px 0;padding:20px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}figure svg{display:block;width:100%;height:auto}figure img{display:block;width:100%;height:auto}figcaption{max-width:80ch;font-size:.91rem;color:var(--soft);margin-top:12px}.figure-title{font-size:1.12rem;margin:0 0 14px}.diagram-scroll{overflow:auto}.diagram-scroll svg{min-width:660px}svg text{font-family:Segoe UI,Arial,sans-serif;fill:#182c40}a:focus-visible,summary:focus-visible{outline:3px solid #a4522a;outline-offset:4px}.skip{position:absolute;left:-10000px}.skip:focus{position:static}.sources li{line-height:1.5}section{scroll-margin-top:20px}@media(max-width:660px){main{padding:20px 16px 50px}nav{grid-template-columns:repeat(2,1fr)}h2{font-size:1.35rem}td{min-width:160px}figure{margin:24px 0}.status{font-size:.9rem}}@media print{.diagram-scroll{overflow:visible}.diagram-scroll svg{min-width:0}figure{break-inside:avoid}header h1{font-size:2.4rem}h2{margin-top:32px}main{padding:0}.status{font-size:10pt}}
"""
s.style.append(css)
s.body.insert(0,frag('<a class="skip" href="#product">Skip to instrument</a>'))
# Accessible self-contained diagrams with explicit geometry; arrows are local to each figure.
def diagram(key,title,desc,body,height,caption):
    return f'<figure id="fig-{key}"><h3 class="figure-title">{title}</h3><div class="diagram-scroll"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 {height}" role="img" aria-labelledby="title-{key} desc-{key}"><title id="title-{key}">{title}</title><desc id="desc-{key}">{desc}</desc><defs><marker id="arrow-{key}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#17658d"></path></marker></defs>{body}</svg></div><figcaption>{caption}</figcaption></figure>'
def box(x,y,w,h,label,color="#eef4f7",sub=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}" stroke="#9cbbc9"></rect><text x="{x+w/2}" y="{y+28}" text-anchor="middle" font-size="18" font-weight="600">{label}</text>'+ (f'<text x="{x+w/2}" y="{y+53}" text-anchor="middle" font-size="15">{sub}</text>' if sub else '')
def arrow(key,x1,y1,x2,y2):return f'<path d="M{x1} {y1} L{x2} {y2}" fill="none" stroke="#17658d" stroke-width="2.5" marker-end="url(#arrow-{key})"></path>'
body=box(25,25,200,80,"Exposure plan",sub="Drug • dose • timing")+box(330,25,235,80,"Culture cartridge",sub="Flow • cells • barrier")+box(665,25,210,80,"Measurements",sub="Images • sensors")+arrow('instrument',225,65,330,65)+arrow('instrument',565,65,665,65)+box(330,170,235,80,"External assays",sub="Parent/metabolite • RNA")+arrow('instrument',448,105,448,170)+box(665,170,210,80,"Experiment record",sub="IDs • time • calibration")+arrow('instrument',565,210,665,210)+arrow('instrument',770,105,770,170)+box(25,170,200,80,"Saved prediction",sub="Model • interval • version")+arrow('instrument',125,105,125,170)+ '<path d="M125 250 L125 290 L770 290 L770 250" fill="none" stroke="#17658d" stroke-width="2"></path><text x="450" y="323" text-anchor="middle" font-size="17">Compare prediction with measured outcome; select the next experiment.</text>'
s.find(id='product').find('p').insert_after(frag(diagram('instrument','From intervention to a testable result','The exposure plan feeds the cartridge. Sensors and external assays join an experiment record, which is compared with a prediction saved before the run.',body,345,'Proposed architecture. External assays remain linked by sample identity and timestamps; they need not fit inside the enclosure.')))
body='<rect x="170" y="30" width="540" height="250" fill="#f6fafc" stroke="#17658d" stroke-dasharray="7 5"></rect><text x="190" y="57" font-size="16">SYSTEM BOUNDARY: reservoirs + tubing + chip</text>'+box(210,100,170,75,'Reservoir',sub='Initial inventory')+box(495,100,170,75,'Chip / cells',sub='Transfer and losses')+arrow('boundary',380,136,495,136)+'<path d="M580 175 L580 228 L295 228 L295 175" fill="none" stroke="#17658d" stroke-width="2.5" marker-end="url(#arrow-boundary)"></path><text x="440" y="254" text-anchor="middle" font-size="16">Recirculation stays inside the boundary</text>'+arrow('boundary',20,136,210,136)+'<text x="35" y="107" font-size="16">External feed</text>'+arrow('boundary',665,136,870,136)+'<text x="730" y="105" font-size="16">Effluent / samples</text><text x="450" y="314" text-anchor="middle" font-size="17">Count external inputs once. Keep removed, terminal and extracted pools disjoint.</text>'
after_heading('Exposure accounting: define the boundary before calculating',diagram('boundary','What counts as drug input?','A dashed boundary includes reservoir, tubing and chip. External feed enters once; a recirculation loop remains inside. Effluent and removed samples leave the boundary.',body,337,'Accounting schematic, not a plumbing plan. Material uptake is an internal pool until measured or extracted; disappearance alone cannot identify metabolism.'))
body='<path d="M40 65 L860 65" stroke="#17658d" stroke-width="2" marker-end="url(#arrow-clocks)"></path><text x="40" y="35" font-size="17">Before run</text><text x="365" y="35" font-size="17">During run</text><text x="680" y="35" font-size="17">After endpoint</text>'+box(25,95,255,85,'Pre-run forecast',sub='Earlier calibration + baseline')+box(323,95,255,85,'Online forecast',sub='Only data already available')+box(620,95,255,85,'Retrospective analysis',sub='Endpoint assays + full history')+'<path d="M440 185 L440 220 L770 220" stroke="#a4522a" stroke-width="2" fill="none"></path><circle cx="770" cy="220" r="5" fill="#a4522a"></circle><text x="470" y="252" font-size="16">Sample collected → assay delay → result available</text><text x="450" y="290" text-anchor="middle" font-size="17">A sample timestamp does not make its future assay result available to a forecast.</text>'
after_heading('Three different prediction clocks',diagram('clocks','When may a measurement enter a prediction?','Pre-run forecasts use earlier information; online forecasts only results already available; retrospective analysis can use endpoint assays. Sample collection precedes assay availability.',body,313,'Record observed_at, available_at and forecast_at. The diagram specifies order, not an assay duration.'))
body='<text x="35" y="30" font-size="18">Required sum: 16 × (−128 × −1) = +2048</text><text x="35" y="78" font-size="17">12-bit signed</text><rect x="230" y="55" width="435" height="38" fill="#fbece4"></rect><text x="240" y="81" font-size="17">−2048</text><text x="590" y="81" font-size="17">+2047</text><text x="710" y="81" font-size="17" fill="#a4522a">+2048 does not fit</text><text x="35" y="139" font-size="17">13-bit signed</text><rect x="230" y="116" width="650" height="38" fill="#e7f3ee"></rect><text x="240" y="142" font-size="17">−4096</text><text x="796" y="142" font-size="17">+4095</text><text x="35" y="203" font-size="17">Internal lane: 13 bits</text>'+arrow('range',265,197,485,197)+'<text x="510" y="203" font-size="17">SPI word: 16 bits, sign-extended</text><text x="35" y="254" font-size="16">Range strips are schematic. Supported products require sums from −2048 through +2048.</text>'
after_heading('Arithmetic correction implemented and tested',diagram('range','Why the accumulator needs one more bit','The required positive endpoint is 2048. Twelve signed bits end at 2047, while thirteen signed bits cover the required range. SPI remains a sixteen-bit signed word.',body,277,'Implemented in the local v2.2 source candidate and checked in simulation. Physical-board verification remains outstanding.'))
body=box(25,25,250,75,'Live dynamics',sub='Imaging • impedance • reporters')+box(325,25,250,75,'Sampled chemistry',sub='Parent drug • metabolites')+box(625,25,250,75,'Molecular assays',sub='Selected RNA • protein/activity')+'<path d="M150 100 L150 146 L750 146 L750 100" fill="none" stroke="#17658d" stroke-width="2"></path><path d="M450 100 L450 205" fill="none" stroke="#17658d" stroke-width="2" marker-end="url(#arrow-modalities)"></path><text x="450" y="177" text-anchor="middle" font-size="16">Join by culture identity, intervention and measurement time</text>'+box(195,210,510,75,'Mechanism test',sub='Does a controlled intervention distinguish competing explanations?')+'<text x="450" y="324" text-anchor="middle" font-size="16">RNA abundance ≠ protein activity. Sister cultures ≠ repeated samples of the same cells.</text>'
s.find(id='scales').find('div',class_='picture').replace_with(frag(diagram('modalities','Three measurement streams, one experimental question','Live dynamics, sampled chemistry and molecular assays join through culture identity and time. A controlled intervention tests a mechanism; correlation between streams alone does not establish it.',body,346,'Proposed measurement design. Fixation or lysis ends observation of that sample; use matched cultures or a qualified alternative for a time course.')))
# Standard plotting library for the analytic scientific figure; embed SVG for a portable HTML.
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':11,'svg.fonttype':'none'})
t=np.linspace(0,180,361); receiver=5*(1-np.exp(-.012*t));donor=10-receiver
fig,ax=plt.subplots(figsize=(9.2,4.2),layout='constrained')
ax.plot(t,donor,color='#17658d',lw=2.5,label='Donor')
ax.plot(t,receiver,color='#24745d',lw=2.5,label='Receiver')
ax.axhline(5,color='#43596b',ls=':',lw=1,label='Equilibrium: 5 nmol per side')
ax.axvline(60,color='#9cbbc9',ls='--',lw=1)
ax.scatter([60,60],[10-5*(1-math.exp(-.72)),5*(1-math.exp(-.72))],color=['#17658d','#24745d'])
ax.annotate('1 hour: 2.566 nmol',xy=(60,5*(1-math.exp(-.72))),xytext=(84,1.2),arrowprops={'arrowstyle':'->','color':'#24745d'},color='#24745d')
ax.set(xlabel='Time (minutes)',ylabel='Unchanged parent amount (nmol)',xlim=(0,180),ylim=(0,10))
ax.spines[['top','right']].set_visible(False);ax.grid(axis='y',color='#dbe5ea',lw=.6);ax.legend(frameon=False,loc='upper right')
fig.savefig(OUT/'closed_transport.svg');fig.savefig(OUT/'closed_transport.png',dpi=150);plt.close(fig)
chart=BeautifulSoup((OUT/'closed_transport.svg').read_text(encoding='utf-8'),'html.parser').find('svg')
chart['role']='img';chart['aria-labelledby']='transport-title transport-desc'
chart.insert(0,frag('<title id="transport-title">Synthetic closed two-compartment transport</title><desc id="transport-desc">Donor decreases from ten nanomoles and receiver increases from zero toward five each. At sixty minutes receiver contains 2.566 nanomoles. Total remains ten throughout.</desc>'))
for key in ('width','height'):chart.attrs.pop(key,None)
plot='<figure id="fig-transport"><h3 class="figure-title">Equilibration changes the apparent slope</h3>'+str(chart)+'<figcaption><strong>Calculated example, not experimental data.</strong> Equal 1 mL compartments; 10 µM initial donor; area 1 cm²; permeability 10⁻⁶ m/s; no loss, feed or sampling. Total remains 10 nmol. The one-hour sink approximation underestimates the input permeability by 28.7%. <a href="TRITONE_editorial_2026-10-04/closed_transport.svg">Download plot</a>.</figcaption></figure>'
after_heading('Transport model and an exact numerical check',plot)
# Keep source bibliography and all external reference destinations unchanged.
assert [(x['id'],x.find('a')['href']) for x in s.select('.sources li[id]')]==[(x['id'],x.find('a')['href']) for x in original.select('.sources li[id]')]
text=str(s)
(ROOT/'TRITONE_revised_scientific_guide_2026-10-03.html').write_text(text,encoding='utf-8')
(OUT/'changes.json').write_text(json.dumps(changes,ensure_ascii=False,indent=2),encoding='utf-8')
def words(doc):
    doc=BeautifulSoup(str(doc),'html.parser')
    for tag in doc.select('style,script,svg'):tag.decompose()
    return len(doc.get_text(' ',strip=True).split())
print(json.dumps({'before_words':words(original),'after_words':words(s),'changes':len(changes),'new_figures':len(s.find_all('figure'))},indent=2))
