// Gemeinsame Texte in der Reihenfolge [Deutsch, English, Español]. Die Städte stehen in neapel.js und barcelona.js.
const TEXT = {
  ctaA: ["Alle Orte ansehen","See all places","Ver todos los lugares"], ctaB: ["Karte öffnen","Open the map","Abrir el mapa"],
  hPlaces: ["Sehenswürdigkeiten","Sights","Qué ver"],
  pPlaces: ["{} Orte, nach Gegend sortiert. Jeder hat eine eigene Seite mit Bildern, Adresse, Zeiten, Tipp und Route.","{} places, sorted by area. Each has its own page with pictures, address, times, a tip and directions.","{} lugares ordenados por zonas. Cada uno tiene su página con fotos, dirección, horario, consejo y ruta."],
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
  sort: ["Sortieren","Sort","Ordenar"], sorts: [["Nach Gegend","By area","Por zona"],["Beliebte zuerst","Popular first","Populares primero"],["Name A bis Z","Name A to Z","Nombre A a Z"],["Günstigste zuerst","Cheapest first","Más baratos primero"],["Kürzester Besuch","Shortest visit","Visita más corta"],["In meiner Nähe","Near me","Cerca de mí"]],
  hFood: ["Essen und Trinken","Food and drink","Comer y beber"],
  pFood: ["Das solltest du probiert haben, mit Adressen, die auch Einheimische kennen.","What you should try, with addresses the locals know too.","Lo que tienes que probar, con direcciones que también conoce la gente de aquí."],
  hAreas: ["Viertel","Neighbourhoods","Barrios"],
  pAreas: ["Sechs Gegenden, sechs Stimmungen. So findest du heraus, wo du bummeln oder wohnen willst.","Six areas, six moods. Find out where you want to stroll or stay.","Seis zonas, seis ambientes. Descubre dónde pasear o alojarte."],
  hTrips: ["Ausflüge","Day trips","Excursiones"],
  pTrips: ["Ziele für einen Tag. Die Fahrzeiten gelten für eine Richtung und sind ungefähre Werte.","Places for a day out. Travel times are one way and approximate.","Destinos para un día. Los tiempos son por trayecto y aproximados."],
  hTips: ["Gut zu wissen","Good to know","Información útil"],
  hClimate: ["Wann ist es am schönsten?","When is the best time?","¿Cuándo es mejor ir?"],
  hMap: ["Karte","Map","Mapa"], toMap: ["Auf der Karte","On the map","En el mapa"], bigMap: ["Große Karte öffnen","Open large map","Abrir mapa grande"], noMap: ["Die Karte lässt sich auf diesem Gerät gerade nicht laden. Die Routen in Google Maps funktionieren trotzdem.","The map cannot be loaded on this device right now. Routes in Google Maps still work.","El mapa no se puede cargar ahora en este dispositivo. Las rutas en Google Maps sí funcionan."],
  zoomIn: ["Näher","Zoom in","Acercar"], zoomOut: ["Weiter weg","Zoom out","Alejar"], mapModes: [["Orte","Places","Lugares"],["Touren","Walks","Paseos"],["Ausflüge","Day trips","Excursiones"],["Merkliste","Saved","Guardados"]],
  inView: ["{} Orte im Bild","{} places in view","{} lugares a la vista"], moreIn: ["Verschiebe die Karte oder zoome näher, um andere Orte zu sehen.","Move or zoom the map to see other places.","Mueve o acerca el mapa para ver otros lugares."], pickTour: ["Tour wählen","Choose a walk","Elige un paseo"], showAll: ["Alles zeigen","Show all","Ver todo"],
  hTours: ["Spaziergänge","Walks","Paseos"], pTours: ["Fertige Runden zu Fuß, mit echtem Weg auf der Karte. In Google Maps öffnen und loslaufen.","Ready-made walks with the real route on the map. Open in Google Maps and set off.","Rutas a pie ya preparadas, con el camino real en el mapa. Ábrelas en Google Maps y empieza a andar."], stops: ["{} Stopps","{} stops","{} paradas"], tourStat: ["{} km, etwa {} Min. Gehzeit","{} km, about {} min walking","{} km, unos {} min andando"], hStops: ["Die Stopps","The stops","Las paradas"], openTour: ["Tour ansehen","View walk","Ver paseo"], inTour: ["Teil dieser Spaziergänge","Part of these walks","Forma parte de estos paseos"],
  hFeste: ["Feste und Termine","Festivals and events","Fiestas y eventos"], pFeste: ["Wann im Jahr besonders viel los ist. Das nächste Fest steht oben.","When the city celebrates. The next event comes first.","Cuándo celebra la ciudad. La próxima fiesta aparece primero."], next: ["Als Nächstes","Up next","Próxima"],
  hSaved: ["Merkliste","Saved places","Guardados"], pSaved: ["In der kürzesten Reihenfolge, fertig für Google Maps.","In the shortest order, ready for Google Maps.","En el orden más corto, listos para Google Maps."], savedNone: ["Noch nichts gemerkt. Tippe bei einem Ort auf „Merken“, dann entsteht hier deine Route.","Nothing saved yet. Tap “Save” on a place and your route will appear here.","Aún no hay nada guardado. Pulsa «Guardar» en un lugar y aquí aparecerá tu ruta."], part: ["Route Teil {}","Route part {}","Ruta, parte {}"], partNote: ["Google Maps nimmt höchstens zehn Stopps pro Route, darum ist deine Liste aufgeteilt.","Google Maps allows ten stops per route, so your list is split.","Google Maps admite diez paradas por ruta, por eso la lista está dividida."], remove: ["Entfernen","Remove","Quitar"],
  hMood: ["Worauf hast du heute Lust?","What are you in the mood for?","¿Qué te apetece hoy?"], hIdeen: ["Ideen für jeden Moment","Ideas for every moment","Ideas para cada momento"], pIdeen: ["Kleine Listen, passend zu Wetter, Laune und Begleitung.","Short lists to suit the weather, your mood and your company.","Listas cortas según el tiempo, las ganas y la compañía."], prevI: ["Vorherige Idee","Previous idea","Idea anterior"], nextI: ["Nächste Idee","Next idea","Idea siguiente"],
  findAll: ["Pizza, Strand, Museum …","Pizza, beach, museum …","Pizza, playa, museo …"], find: ["Suchen","Search","Buscar"], also: ["Auch passend: Essen und Ausflüge","Also matching: food and day trips","También: comida y excursiones"],
  hMore: ["Mehr entdecken","Explore more","Descubre más"], hDay: ["Ort des Tages","Place of the day","Lugar del día"], hEat: ["Wo du isst und trinkst","Where to eat and drink","Dónde comer y beber"], back: ["Zurück","Back","Atrás"], prev: ["Vorheriger Ort","Previous place","Lugar anterior"], nextP: ["Nächster Ort","Next place","Lugar siguiente"], today: ["Heute geschlossen","Closed today","Hoy cerrado"], pCredits: ["Danke an alle, die ihre Fotos frei zur Verfügung stellen.","Thanks to everyone who shares their photos freely.","Gracias a todas las personas que comparten sus fotos."], mapCredit: ["Kartendaten: © OpenStreetMap-Mitwirkende, Overture Maps Foundation. Darstellung mit MapLibre GL.","Map data: © OpenStreetMap contributors, Overture Maps Foundation. Rendered with MapLibre GL.","Datos del mapa: © colaboradores de OpenStreetMap, Overture Maps Foundation. Visualización con MapLibre GL."], menu: ["Alle Seiten","All pages","Todas las páginas"], skip: ["Zum Inhalt","Skip to content","Ir al contenido"], links: ["Offizielle Websites","Official websites","Webs oficiales"], transit: ["Verbindung in Google Maps","Travel options in Google Maps","Cómo llegar en Google Maps"],
  note: ["Preise und Öffnungszeiten sind Richtwerte (Stand Dezember 2026). Bitte vor dem Besuch auf der offiziellen Website prüfen.","Prices and opening times are a guide (as of December 2026). Please check the official website before you visit.","Los precios y horarios son orientativos (diciembre de 2026). Consulta la web oficial antes de tu visita."],
  symbol: ["Symbolbild","Illustrative photo","Imagen ilustrativa"],
  credits: ["Bildnachweise","Photo credits","Créditos de las fotos"],
  free: ["Gratis","Free","Gratis"], about: ["ca. {} €","approx. €{}","aprox. {} €"], varies: ["Preis je nach Termin","Price varies by date","Precio según fecha"], hours: ["{} Std.","{} h","{} h"],
  share: ["Teilen","Share","Compartir"], shareList: ["Liste teilen","Share list","Compartir lista"], copied: ["Link kopiert. Jetzt in eine Nachricht einfügen.","Link copied. Paste it into a message.","Enlace copiado. Pégalo en un mensaje."], copyThis: ["Diesen Link kopieren:","Copy this link:","Copia este enlace:"],
  listTitle: ["Meine Liste für {}","My list for {}","Mi lista para {}"], listP: ["Diese Orte hat jemand für dich ausgesucht.","Someone picked these places for you.","Alguien eligió estos lugares para ti."], take: ["Auf meine Merkliste","Add to my list","Añadir a mi lista"], one1: ["1 Ort","1 place","1 lugar"],
  here: ["Mein Standort","My location","Mi ubicación"], locating: ["Dein Standort wird gesucht …","Finding your location …","Buscando tu ubicación …"], located: ["Die nächsten Orte stehen oben.","The nearest places are at the top.","Los lugares más cercanos están arriba."], farAway: ["Du bist gerade nicht in {}. Vor Ort zeigt dir das die nächsten Ziele.","You are not in {} right now. Once there, this shows what is closest.","Ahora no estás en {}. Allí verás lo más cercano."], noPlace: ["Standort nicht verfügbar. Bitte im Browser erlauben.","Location unavailable. Please allow it in your browser.","Ubicación no disponible. Permítela en el navegador."],
  hPhone: ["Für dein Handy","For your phone","Para tu móvil"], bigText: ["Größere Schrift","Larger text","Letra más grande"], bigTextP: ["Alles besser lesbar. Geht auch oben über das große A.","Easier to read. Also available via the large A at the top.","Más fácil de leer. También con la A grande de arriba."], bigTextB: ["Größere Schrift","Larger text","Letra más grande"],
  app: ["Wie eine App","Like an app","Como una app"], appP: ["Im Menü des Browsers „Zum Startbildschirm hinzufügen“ wählen. Dann öffnet ein Symbol den Reiseführer.","Choose “Add to Home screen” in the browser menu. An icon then opens the guide.","Elige «Añadir a pantalla de inicio» en el menú del navegador. Un icono abrirá la guía."], appIos: ["In Safari unten auf Teilen tippen, dann „Zum Home-Bildschirm“. Danach öffnet ein Symbol den Reiseführer.","In Safari tap Share, then “Add to Home Screen”. An icon then opens the guide.","En Safari toca Compartir y «Añadir a pantalla de inicio». Un icono abrirá la guía."], appB: ["Jetzt installieren","Install now","Instalar ahora"],
  off: ["Ohne Internet","Without internet","Sin internet"], offP: ["{} mit Fotos und Karte auf dem Gerät speichern, etwa {} MB. Am besten zu Hause im WLAN.","Save {} with photos and map on this device, about {} MB. Best done at home on Wi-Fi.","Guarda {} con fotos y mapa en este dispositivo, unos {} MB. Mejor en casa con wifi."], offB: ["Speichern","Save","Guardar"], offWork: ["Wird gespeichert: {} %","Saving: {}%","Guardando: {} %"], offDone: ["Gespeichert. Der Reiseführer geht jetzt auch ohne Internet.","Saved. The guide now works without internet.","Guardado. La guía ya funciona sin internet."], offBad: ["Nicht alles konnte gespeichert werden. Bitte noch einmal versuchen.","Not everything could be saved. Please try again.","No se pudo guardar todo. Inténtalo de nuevo."], offReady: ["{} ist gespeichert und geht auch ohne Internet. Nur Google Maps braucht eine Verbindung.","{} is saved and works without internet. Only Google Maps needs a connection.","{} está guardado y funciona sin internet. Solo Google Maps necesita conexión."],
  tell: ["Weitersagen","Tell others","Compártela"], tellP: ["Schick den Reiseführer an Familie und Freunde.","Send the guide to family and friends.","Envía la guía a tu familia y amigos."],
  way: ["Anreise","Getting there","Cómo llegar"], best: ["Highlights","Highlights","Lo mejor"], moreTrips: ["Weitere Ausflüge in der Nähe","More day trips nearby","Más excursiones cerca"], prevT: ["Vorheriger Ausflug","Previous trip","Excursión anterior"], nextT: ["Nächster Ausflug","Next trip","Excursión siguiente"],
  address: ["Adresse","Address","Dirección"], stop: ["Haltestelle","Nearest stop","Parada"], open: ["Zeiten","Opening times","Horario"], time: ["Dauer","Time needed","Duración"], price: ["Eintritt","Entry","Entrada"], tip: ["Tipp","Tip","Consejo"],
  always: ["Jederzeit zugänglich","Always open","Siempre abierto"], see: ["Aktuelle Zeiten vor dem Besuch prüfen","Check current times before you go","Consulta el horario antes de ir"], closed: ["{} geschlossen","Closed {}","Cierra {}"],
  map: ["Karte","Map","Mapa"], site: ["Website","Website","Sitio web"], details: ["Details","Details","Detalles"], close: ["Schließen","Close","Cerrar"],
  add: ["Merken","Save","Guardar"], added: ["Gemerkt","Saved","Guardado"], route: ["Route in Google Maps","Route in Google Maps","Ruta en Google Maps"], clear: ["Leeren","Clear","Vaciar"],
  one: ["1 Ort gemerkt","1 place saved","1 lugar guardado"], many: ["{} Orte gemerkt","{} places saved","{} lugares guardados"],
  search: ["Ort suchen","Search places","Buscar lugar"], none: ["Kein Ort gefunden. Versuche ein anderes Wort oder Thema.","No place found. Try another word or theme.","No se encontró ningún lugar. Prueba otra palabra o tema."], all: ["Alle {} anzeigen","Show all {}","Ver los {}"], less: ["Weniger anzeigen","Show fewer","Ver menos"],
  language: ["Sprache","Language","Idioma"], filter: ["Thema","Theme","Tema"], city: ["Stadt","City","Ciudad"]
};
const DAYS = [["montags","dienstags","mittwochs","donnerstags","freitags","samstags","sonntags"],["Mondays","Tuesdays","Wednesdays","Thursdays","Fridays","Saturdays","Sundays"],["los lunes","los martes","los miércoles","los jueves","los viernes","los sábados","los domingos"]];

// Seiten: [Kürzel in der Adresse, Name, Symbol, kurze Erklärung, Bild Neapel, Bild Barcelona]
const NAV = [
  ["start",["Start","Home","Inicio"],'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],
  ["sehen",["Sehen","Sights","Ver"],'<path d="M3 21h18M5 21V10m4.7 11V10m4.6 11V10M19 21V10M3 10l9-6 9 6z"/>',["Alle Orte zum Suchen, Filtern und Sortieren","Every place to search, filter and sort","Todos los lugares para buscar, filtrar y ordenar"],"plebiscito","b-guell"],
  ["karte",["Karte","Map","Mapa"],'<path d="M9 4 3 6.500V20l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20"/>',["Alle Orte, Touren und Ausflüge auf einen Blick","Places, walks and day trips at a glance","Lugares, paseos y excursiones de un vistazo"],"spaccanapoli","b-bunkers"],
  ["essen",["Essen","Food","Comer"],'<path d="M12 21 3.5 6.5C9 3.5 15 3.5 20.5 6.5zM9 9.5h.01M14 9h.01M12 14h.01"/>',["Gerichte und die besten Adressen","Dishes and the best addresses","Platos y las mejores direcciones"],"margherita","b-paella"],
  ["touren",["Touren","Walks","Paseos"],'<circle cx="6" cy="19" r="2.200"/><circle cx="18" cy="5" r="2.200"/><path d="M8.200 19H15a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h6.800"/>',["Spaziergänge mit Weg und Drei-Tage-Plan","Walks with routes and a three-day plan","Paseos con ruta y plan de tres días"],"umberto","b-bisbe"],
  ["ausfluege",["Ausflüge","Trips","Excursiones"],'<path d="M3 14h18l-3 6H6zM12 14V3l6 8h-6"/>',["Inseln, Küste, Berge und alte Städte","Islands, coast, mountains and old towns","Islas, costa, montañas y pueblos"],"capri","b-montserrat"],
  ["ideen",["Ideen","Ideas","Ideas"],'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3z"/>',["Listen für Regen, Sonnenuntergang, Kinder und mehr","Lists for rain, sunset, children and more","Listas para lluvia, atardecer, niños y más"],"lungomare","b-bunkers"],
  ["quiz",["Quiz","Quiz","Quiz"],'<path d="M4 4h16v16H4zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>',["Fünf Fragen oder der Zufall wählen für dich","Five questions or pure chance choose for you","Cinco preguntas o el azar eligen por ti"],"sotterranea","b-laberint"],
  ["viertel",["Viertel","Areas","Barrios"],'<path d="M3 21V9l5-4 5 4v12M13 21v-9h8v9M3 21h18M7 13h2M7 17h2M16 16h2"/>',["Wo du bummeln oder wohnen willst","Where to stroll or stay","Dónde pasear o alojarte"],"v-quartieri","b-v-gracia"],
  ["feste",["Feste","Events","Fiestas"],'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M12 12.500l.8 1.700 1.900.2-1.400 1.300.4 1.900-1.700-.9-1.700.9.4-1.900-1.400-1.300 1.900-.2z"/>',["Was wann im Jahr gefeiert wird","What is celebrated when","Qué se celebra y cuándo"],"armeno","b-ajuntament"],
  ["tipps",["Tipps","Tips","Consejos"],'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',["Anreise, Nahverkehr, Wetter und Sprache","Getting there, transport, weather and phrases","Llegada, transporte, clima y frases"],"funicolare","b-teleferic"]
];
const TABS = ["start", "sehen", "karte", "essen"], MEHR = [["Mehr","More","Más"],'<path d="M5 12h.01M12 12h.01M19 12h.01"/>'];
const HAUPT = ["sehen", "karte", "essen", "touren", "ausfluege", "quiz", "tipps"]; // Menü am PC

const CATS = [
  ["alle",["Alle","All","Todo"]],["geheim",["Geheimtipps","Hidden gems","Joyas ocultas"]],["gaudi",["Gaudí und Jugendstil","Gaudí and Modernisme","Gaudí y modernismo"]],["kirche",["Kirchen","Churches","Iglesias"]],
  ["kunst",["Museen und Kunst","Museums and art","Museos y arte"]],["burg",["Burgen und Paläste","Castles and palaces","Castillos y palacios"]],
  ["lokal",["Cafés und Pizzerien","Cafés and pizzerias","Cafés y pizzerías"]],["platz",["Plätze und Märkte","Squares and markets","Plazas y mercados"]],["blick",["Aussicht und Meer","Views and sea","Vistas y mar"]],
  ["natur",["Parks und Natur","Parks and nature","Parques y naturaleza"]],["unter",["Unterwelt","Underground","Subterráneo"]],
  ["familie",["Mit Kindern","With children","Con niños"]],["gratis",["Gratis","Free","Gratis"]]
];

// Alltagswörter für die Suche, je Thema und für einzelne Orte
const SUCHWORTE = {
  kirche: "kirche dom church cathedral iglesia catedral", kunst: "museum museen museo galerie gallery galeria kunst art arte", burg: "burg schloss palast castle palace castillo palacio",
  platz: "platz square plaza", natur: "park garten garden jardin natur nature", unter: "unterirdisch untergrund underground subterraneo", familie: "kinder familie children kids family ninos",
  blick: "aussicht ausblick view vista mirador", geheim: "geheimtipp hidden gem joya",
  orte: [
    ["pizza pizzeria", "michele sorbillo starita dimatteo concettina brandi attilio kalo"],
    ["kaffee cafe coffee", "gambrinus mexico scaturchio professore intramoenia b-4gats b-viader b-opera"],
    ["strand baden schwimmen beach swim playa nadar", "gaiola marechiaro donnanna capomiseno b-barceloneta b-santsebastia b-forum b-portolimpic"],
    ["markt market mercado", "pignasecca nolana vergini antignano b-boqueria b-caterina b-santantoni b-encants"],
    ["einkaufen shoppen shopping laden shops compras tiendas", "viatoledo scarlatti calabritto pontechiaia armeno umberto b-passeig b-arenas b-rambla"],
    ["faehre fahre schiff ferry boat barco", "hafen mergellina"], ["fussball fußball football soccer futbol", "stadio maradona b-campnou"], ["vesuv blick vesuvius vesubio", "santelmo echia lungomare sanmartino"]
  ]
};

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
