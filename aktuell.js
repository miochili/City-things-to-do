// Aktuelle Hinweise, geprüft am STAND. zu: 1 = Ort zurzeit gesperrt (fehlt dann in Plan, Quiz und Zufall).
// von/bis (optional, JJJJ-MM-TT): Hinweis verschwindet nach „bis“ von selbst, gesperrt nur zwischen „von“ und „bis“.
// auf: 1 = der wöchentliche Ruhetag gilt bis dahin nicht.
const STAND = "2026-12-27";
const PARK = ["Der Naturpark Collserola ist wegen der Afrikanischen Schweinepest gesperrt, auch für Spaziergänger. Eine Lockerung ist frühestens für Anfang 2027 im Gespräch.","The Collserola nature park is closed because of African swine fever, walkers included. Any easing is expected in early 2027 at the soonest.","El parque natural de Collserola está cerrado por la peste porcina africana, también para paseantes. No se espera ninguna relajación antes de principios de 2027."];
const TIBI = ["Der Wald rundherum ist wegen der Afrikanischen Schweinepest gesperrt. Zum Gipfel deshalb nur mit der Standseilbahn Cuca de Llum oder auf der Straße.","The surrounding woods are closed because of African swine fever. Go up only by the Cuca de Llum funicular or by road.","El bosque de alrededor está cerrado por la peste porcina africana. Sube solo con el funicular Cuca de Llum o por carretera."];
const BUCHT = ["Die Metro M2 fährt bis zum 10. April 2027 nicht zwischen Campi Flegrei und Pozzuoli. Nimm die Cumana-Bahn ab Montesanto.","Until 10 April 2027 metro M2 does not run between Campi Flegrei and Pozzuoli. Take the Cumana line from Montesanto.","Hasta el 10 de abril de 2027 el metro M2 no circula entre Campi Flegrei y Pozzuoli. Toma la Cumana desde Montesanto."];
const FEIER = ["Über die Feiertage bis zum 5. Januar 2027 täglich offen, auch mittwochs, außer am 31. Dezember. Nur mit Buchung.","Open daily over the holidays until 5 January 2027, Wednesdays included, except 31 December. Booking required.","Abierto a diario en fiestas hasta el 5 de enero de 2027, también los miércoles, salvo el 31 de diciembre. Solo con reserva."];
const AKTUELL = {
  catacombe: { auf: 1, bis: "2027-01-05", x: FEIER }, gaudioso: { auf: 1, bis: "2027-01-05", x: FEIER }, fontanelle: { auf: 1, bis: "2027-01-05", x: FEIER },
  "b-aigues": { zu: 1, x: PARK },
  "b-vallvidrera": { zu: 1, x: PARK },
  "b-oreneta": { zu: 1, x: ["Der Park ist wegen der Afrikanischen Schweinepest im nahen Collserola-Wald seit März 2026 geschlossen.","The park has been closed since March 2026 because of African swine fever in the nearby Collserola woods.","El parque está cerrado desde marzo de 2026 por la peste porcina africana en la cercana sierra de Collserola."] },
  "b-collserola": { zu: 1, x: ["Der Turm liegt im gesperrten Naturpark. 2026 war die Aussichtsebene nur an einzelnen Abenden offen, Tickets gibt es dann über tibidabo.cat.","The tower stands in the closed nature park. In 2026 the viewing level opened only on selected evenings, with tickets from tibidabo.cat.","La torre está en el parque natural cerrado. En 2026 el mirador abrió solo algunas tardes, con entradas en tibidabo.cat."] },
  "b-tibidabo": { x: TIBI },
  "b-sagratcor": { x: TIBI },
  "b-guell": { bis: "2027-03-05", x: ["Bis zum 5. März 2027 sind einige Wege im oberen Teil gesperrt. Der Park selbst ist offen.","Some paths in the upper part are closed until 5 March 2027. The park itself is open.","Algunos caminos de la parte alta están cerrados hasta el 5 de marzo de 2027. El parque está abierto."] },
  "b-mila": { zu: 1, von: "2027-01-11", bis: "2027-01-17", x: ["Vom 11. bis 17. Januar 2027 geschlossen.","Closed from 11 to 17 January 2027.","Cerrado del 11 al 17 de enero de 2027."] },
  "b-framis": { zu: 1, von: "2026-12-25", bis: "2026-12-31", x: ["Über Weihnachten bis zum 31. Dezember geschlossen, ebenso im August.","Closed over Christmas until 31 December, and in August.","Cerrado en Navidad hasta el 31 de diciembre, y también en agosto."] },
  mann: { x: ["Es wird umgebaut: Das Alexandermosaik war zuletzt nicht zu sehen, Mosaiksaal, Geheimes Kabinett und Teile der Farnese-Statuen waren geschlossen. Vor dem Kauf auf der Website nachsehen.","Work is under way: the Alexander Mosaic was recently not on display, and the mosaic rooms, the Secret Cabinet and some Farnese statues were closed off. Check the website before you buy.","Está en obras: el mosaico de Alejandro no se podía ver últimamente, y estaban cerrados los mosaicos, el Gabinete Secreto y parte de las estatuas Farnesio. Consulta la web antes de comprar."] },
  capodimonte: { x: ["Teile des Museums werden umgebaut, der dritte Stock und viele Säle im ersten waren zuletzt zu. Die Meisterwerke hängen im zweiten Stock.","Parts of the museum are being rebuilt; the third floor and many first-floor rooms were recently closed. The masterpieces are on the second floor.","Parte del museo está en obras: la tercera planta y muchas salas de la primera estaban cerradas. Las obras maestras están en la segunda."] },
  ovo: { bis: "2027-01-08", x: ["Nach drei Jahren wieder offen: bis zum 8. Januar 2027 gratis, 10–13 und 14–18 Uhr, nicht am 1. Januar. Platz auf ovum.show buchen.","Open again after three years: free until 8 January 2027, 10:00–13:00 and 14:00–18:00, not on 1 January. Book at ovum.show.","Abierto de nuevo tras tres años: gratis hasta el 8 de enero de 2027, 10–13 y 14–18 h, salvo el 1 de enero. Reserva en ovum.show."] },
  rioneterra: { zu: 1, x: ["Seit dem Erdbeben vom 31. Juli 2026 geschlossen, bis alles geprüft ist.","Closed since the earthquake of 31 July 2026 until safety checks are done.","Cerrado desde el terremoto del 31 de julio de 2026, hasta terminar las inspecciones."] },
  flavio: { bis: "2027-04-10", x: BUCHT }, serapis: { bis: "2027-04-10", x: BUCHT }, pozzuoli: { bis: "2027-04-10", x: BUCHT }
};
// Strecken, die gerade nicht fahren: Linie, ab dieser Haltestelle (sonst ganz), Ende
const GESPERRT = {
  neapel: [{ l: "Funicolare Montesanto", x: ["Die Standseilbahn Montesanto wird überholt und fährt nicht. Zum Vomero mit der Metro M1 oder der Funicolare Centrale.","The Montesanto funicular is being overhauled and does not run. Take metro M1 or the Centrale funicular to the Vomero.","El funicular de Montesanto está en revisión y no circula. Sube al Vomero con el metro M1 o el funicular Centrale."] }, { l: "M2", ab: "Campi Flegrei", bis: "2027-04-10", x: BUCHT }],
  barcelona: []
};
const tag_ = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const gilt = (h, d = new Date()) => !!h && (!h.bis || tag_(d) <= h.bis); // noch aktuell?
const shut = (k, d = new Date()) => { const h = AKTUELL[k]; return !!h?.zu && gilt(h, d) && (!h.von || tag_(d) >= h.von); };
const ruht = (p, d = new Date()) => !!p[6] && (d.getDay() || 7) === p[6] && !(AKTUELL[p[0]]?.auf && gilt(AKTUELL[p[0]], d)); // wöchentlicher Ruhetag
const served = (c, l) => { const g = GESPERRT[c].find(g => g.l === l[0] && gilt(g)); return !g ? l[4] : g.ab ? l[4].slice(0, l[4].indexOf(g.ab) + 1) : []; };
