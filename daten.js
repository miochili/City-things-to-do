// Gemeinsame Texte in der Reihenfolge [Deutsch, English, Español]. Die Städte stehen in neapel.js und barcelona.js.
const TEXT = {
  ctaA: ["Sehenswürdigkeiten","See the sights","Qué ver"], ctaB: ["Plan für 3 Tage","3-day plan","Plan de 3 días"],
  hPlaces: ["Sehenswürdigkeiten","Sights","Qué ver"],
  pPlaces: ["Nach Gegend sortiert, damit du Orte in der Nähe verbinden kannst. Tippe auf einen Ort für Adresse, Zeiten und Tipps. Aus gemerkten Orten wird eine Route zu Fuß in Google Maps.","Sorted by area so you can combine places nearby. Tap a place for address, times and tips. Saved places become a walking route in Google Maps.","Ordenado por zonas para combinar lugares cercanos. Toca un lugar para ver dirección, horarios y consejos. Los guardados se convierten en una ruta a pie en Google Maps."],
  hTop: ["Die acht wichtigsten Orte","The eight must-sees","Los ocho imprescindibles"], pTop: ["Wenig Zeit? Fang hier an.","Short on time? Start here.","¿Poco tiempo? Empieza por aquí."],
  hGallery: ["Bilder","Pictures","Imágenes"], photo: ["Bild","Picture","Imagen"],
  hIdeas: ["Was passt zu dir?","What suits you?","¿Qué va contigo?"],
  pIdeas: ["Fünf kurze Fragen oder einfach der Zufall: Du bekommst Orte nah beieinander, schon in der besten Reihenfolge und fertig für Google Maps.","Five quick questions or pure chance: you get places close together, already in the best order and ready for Google Maps.","Cinco preguntas rápidas o puro azar: recibes lugares cercanos, en el mejor orden y listos para Google Maps."],
  modes: [["Quiz","Quiz","Quiz"],["Zufall","Random","Al azar"]], qStep: ["Frage {} von {}","Question {} of {}","Pregunta {} de {}"], qBack: ["Zurück","Back","Atrás"], qAgain: ["Quiz neu starten","Restart quiz","Repetir quiz"],
  qResult: ["Dein Programm","Your programme","Tu programa"], qMatch: ["passt zu {} %","{}% match","encaja al {} %"],
  rWhat: ["Worauf hast du Lust?","What do you feel like?","¿Qué te apetece?"], rWhere: ["Wo?","Where?","¿Dónde?"], rAny: ["Überall","Anywhere","En cualquier sitio"], rAll: ["Überrasch mich","Surprise me","Sorpréndeme"], rNum: ["Wie viele Orte?","How many places?","¿Cuántos lugares?"],
  rGo: ["Zufällig auswählen","Pick at random","Elegir al azar"], rOne: ["1 Ort","1 place","1 lugar"], rMany: ["{} Orte","{} places","{} lugares"],
  rNone: ["Dafür gibt es hier keinen Ort. Wähle ein anderes Thema oder eine andere Gegend.","No place matches here. Choose another theme or area.","No hay lugares así aquí. Elige otro tema u otra zona."],
  rFew: ["Mehr passende Orte gibt es hier nicht in der Nähe.","There are no more matching places nearby.","No hay más lugares así cerca."],
  walk: ["{} Min. zu Fuß","{} min on foot","{} min a pie"], total: ["Insgesamt etwa {} km, {} Min. zu Fuß","About {} km in total, {} min on foot","Unos {} km en total, {} min a pie"],
  rSave: ["Alle merken","Save all","Guardar todos"], rMap: ["Route in Google Maps","Route in Google Maps","Ruta en Google Maps"], goThere: ["Route dorthin","Directions","Cómo llegar"], near: ["In der Nähe","Nearby","Cerca de aquí"],
  sort: ["Sortieren","Sort","Ordenar"], sorts: [["Nach Gegend","By area","Por zona"],["Beliebte zuerst","Popular first","Populares primero"],["Name A bis Z","Name A to Z","Nombre A a Z"],["Günstigste zuerst","Cheapest first","Más baratos primero"],["Kürzester Besuch","Shortest visit","Visita más corta"]],
  hFood: ["Essen und Trinken","Food and drink","Comer y beber"],
  pFood: ["Das solltest du probiert haben, mit Adressen, die auch Einheimische kennen.","What you should try, with addresses the locals know too.","Lo que tienes que probar, con direcciones que también conoce la gente de aquí."],
  hAreas: ["Viertel","Neighbourhoods","Barrios"],
  pAreas: ["Sechs Gegenden, sechs Stimmungen. So findest du heraus, wo du bummeln oder wohnen willst.","Six areas, six moods. Find out where you want to stroll or stay.","Seis zonas, seis ambientes. Descubre dónde pasear o alojarte."],
  hTrips: ["Ausflüge","Day trips","Excursiones"],
  pTrips: ["Ziele für einen Tag. Die Fahrzeiten gelten für eine Richtung und sind ungefähre Werte.","Places for a day out. Travel times are one way and approximate.","Destinos para un día. Los tiempos son por trayecto y aproximados."],
  hTips: ["Gut zu wissen","Good to know","Información útil"],
  hClimate: ["Wann ist es am schönsten?","When is the best time?","¿Cuándo es mejor ir?"],
  note: ["Preise und Öffnungszeiten sind Richtwerte (Stand Dezember 2026). Bitte vor dem Besuch auf der offiziellen Website prüfen.","Prices and opening times are a guide (as of December 2026). Please check the official website before you visit.","Los precios y horarios son orientativos (diciembre de 2026). Consulta la web oficial antes de tu visita."],
  symbol: ["Symbolbild","Illustrative photo","Imagen ilustrativa"],
  credits: ["Bildnachweise","Photo credits","Créditos de las fotos"],
  free: ["Gratis","Free","Gratis"], about: ["ca. {} €","approx. €{}","aprox. {} €"], varies: ["Preis je nach Termin","Price varies by date","Precio según fecha"], hours: ["{} Std.","{} h","{} h"],
  address: ["Adresse","Address","Dirección"], stop: ["Haltestelle","Nearest stop","Parada"], open: ["Zeiten","Opening times","Horario"], time: ["Dauer","Time needed","Duración"], price: ["Eintritt","Entry","Entrada"], tip: ["Tipp","Tip","Consejo"],
  always: ["Jederzeit zugänglich","Always open","Siempre abierto"], see: ["Aktuelle Zeiten vor dem Besuch prüfen","Check current times before you go","Consulta el horario antes de ir"], closed: ["{} geschlossen","Closed {}","Cierra {}"],
  map: ["Karte","Map","Mapa"], site: ["Website","Website","Sitio web"], details: ["Details","Details","Detalles"], close: ["Schließen","Close","Cerrar"],
  add: ["Merken","Save","Guardar"], added: ["Gemerkt","Saved","Guardado"], route: ["Route öffnen","Open route","Abrir ruta"], clear: ["Leeren","Clear","Vaciar"],
  one: ["1 Ort gemerkt","1 place saved","1 lugar guardado"], many: ["{} Orte gemerkt","{} places saved","{} lugares guardados"],
  search: ["Ort suchen","Search places","Buscar lugar"], none: ["Kein Ort gefunden. Versuche ein anderes Wort oder Thema.","No place found. Try another word or theme.","No se encontró ningún lugar. Prueba otra palabra o tema."], all: ["Alle {} anzeigen","Show all {}","Ver los {}"], less: ["Weniger anzeigen","Show fewer","Ver menos"],
  language: ["Sprache","Language","Idioma"], filter: ["Thema","Theme","Tema"], city: ["Stadt","City","Ciudad"]
};
const DAYS = [["montags","dienstags","mittwochs","donnerstags","freitags","samstags","sonntags"],["Mondays","Tuesdays","Wednesdays","Thursdays","Fridays","Saturdays","Sundays"],["los lunes","los martes","los miércoles","los jueves","los viernes","los sábados","los domingos"]];

const NAV = [
  ["orte",["Sehen","Sights","Ver"],'<path d="M3 21h18M5 21V10m4.7 11V10m4.6 11V10M19 21V10M3 10l9-6 9 6z"/>'],
  ["quiz",["Quiz","Quiz","Quiz"],'<path d="M4 4h16v16H4zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>'],
  ["essen",["Essen","Food","Comer"],'<path d="M12 21 3.5 6.5C9 3.5 15 3.5 20.5 6.5zM9 9.5h.01M14 9h.01M12 14h.01"/>'],
  ["ausfluege",["Ausflüge","Trips","Excursiones"],'<path d="M3 14h18l-3 6H6zM12 14V3l6 8h-6"/>'],
  ["plan",["Plan","Plan","Plan"],'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>'],
  ["tipps",["Tipps","Tips","Consejos"],'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>']
];

const CATS = [
  ["alle",["Alle","All","Todo"]],["geheim",["Geheimtipps","Hidden gems","Joyas ocultas"]],["gaudi",["Gaudí und Jugendstil","Gaudí and Modernisme","Gaudí y modernismo"]],["kirche",["Kirchen","Churches","Iglesias"]],
  ["kunst",["Museen und Kunst","Museums and art","Museos y arte"]],["burg",["Burgen und Paläste","Castles and palaces","Castillos y palacios"]],
  ["lokal",["Cafés und Pizzerien","Cafés and pizzerias","Cafés y pizzerías"]],["platz",["Plätze und Märkte","Squares and markets","Plazas y mercados"]],["blick",["Aussicht und Meer","Views and sea","Vistas y mar"]],
  ["natur",["Parks und Natur","Parks and nature","Parques y naturaleza"]],["unter",["Unterwelt","Underground","Subterráneo"]],
  ["familie",["Mit Kindern","With children","Con niños"]],["gratis",["Gratis","Free","Gratis"]]
];

// Quiz: Frage, dann Antworten [Kürzel, Titel, Erklärung]. Die Bewertung steht in app.js (quizScore).
const QUIZ = [
  [["Worauf hast du am meisten Lust?","What are you most in the mood for?","¿Qué te apetece más?"],[
    ["alt",["Geschichte","History","Historia"],["Kirchen, Burgen und Unterwelt","Churches, castles, underground","Iglesias, castillos y subsuelo"]],
    ["kunst",["Kunst","Art","Arte"],["Museen, Meisterwerke, Street-Art","Museums, masterpieces, street art","Museos, obras maestras, arte urbano"]],
    ["blick",["Aussicht und Natur","Views and nature","Vistas y naturaleza"],["Meer, Parks und weite Blicke","Sea, parks and wide views","Mar, parques y panorámicas"]],
    ["leben",["Straßenleben","Street life","Vida en la calle"],["Plätze, Märkte, Cafés","Squares, markets, cafés","Plazas, mercados, cafés"]]]],
  [["Berühmt oder versteckt?","Famous or hidden?","¿Famoso o escondido?"],[
    ["top",["Die Klassiker","The classics","Los clásicos"],["Was man gesehen haben muss","What everyone should see","Lo imprescindible"]],
    ["geheim",["Versteckte Orte","Hidden places","Lugares escondidos"],["Wo kaum jemand hingeht","Where few people go","Donde casi nadie va"]],
    ["mix",["Eine Mischung","A mix","Una mezcla"],["Von beidem etwas","A bit of both","Un poco de todo"]]]],
  [["Mit wem bist du unterwegs?","Who are you travelling with?","¿Con quién viajas?"],[
    ["familie",["Mit Kindern","With children","Con niños"],["Spannend und nicht zu lang","Fun and not too long","Divertido y no muy largo"]],
    ["paar",["Zu zweit","As a couple","En pareja"],["Romantisch und ruhig","Romantic and calm","Romántico y tranquilo"]],
    ["freunde",["Mit Freunden","With friends","Con amigos"],["Lebendig, mit gutem Essen","Lively, with good food","Animado y con buena comida"]],
    ["allein",["Allein","On my own","Solo o sola"],["In Ruhe entdecken","Discover at your own pace","Descubrir a mi ritmo"]]]],
  [["Was darf der Eintritt kosten?","How much may tickets cost?","¿Cuánto puede costar la entrada?"],[
    ["0",["Nichts","Nothing","Nada"],["Nur Orte ohne Eintritt","Free places only","Solo lugares gratis"]],
    ["12",["Bis etwa 12 €","Up to about €12","Hasta unos 12 €"],["Pro Ort","Per place","Por lugar"]],
    ["egal",["Egal","I don’t mind","Me da igual"],["Hauptsache gut","As long as it is good","Lo importante es que sea bueno"]]]],
  [["Wie viel Zeit hast du?","How much time do you have?","¿Cuánto tiempo tienes?"],[
    ["2",["Zwei Stunden","Two hours","Dos horas"],["Eine kleine Runde","A short round","Una vuelta corta"]],
    ["4",["Einen halben Tag","Half a day","Medio día"],["Entspannt mit Pausen","Relaxed, with breaks","Con calma y pausas"]],
    ["7",["Einen ganzen Tag","A whole day","Un día entero"],["Einmal richtig viel sehen","See as much as possible","Ver todo lo posible"]]]]
];
