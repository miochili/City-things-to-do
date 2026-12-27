// Die Viertel: Mitte [Breite, Länge], für wen es passt, wie es abends ist, was man wissen sollte. Deutsch, Englisch, Spanisch
const VIERTEL = {
  "v-centro": { p: [40.8505, 14.2570], x: [
    ["Beim ersten Besuch: Die meisten Sehenswürdigkeiten liegen vor der Tür.","First-time visitors: most sights are right outside.","Primera visita: casi todo está al lado."],
    ["Lebhaft bis spät, vor allem rund um die Piazza Bellini. Zimmer zum Innenhof sind ruhiger.","Lively until late, especially around Piazza Bellini. Rooms facing the courtyard are quieter.","Animado hasta tarde, sobre todo cerca de Piazza Bellini. Las habitaciones al patio son más tranquilas."],
    ["Viele Häuser haben keinen Aufzug. Frag vor dem Buchen nach dem Stockwerk.","Many buildings have no lift. Ask which floor before you book.","Muchos edificios no tienen ascensor. Pregunta por el piso antes de reservar."]] },
  "v-quartieri": { p: [40.8420, 14.2455], x: [
    ["Wer mittendrin sein und abends günstig essen will.","Anyone who wants to be in the thick of it and eat cheaply at night.","Quien quiera estar en pleno ambiente y cenar barato."],
    ["Laut: Roller, Musik und volle Trattorien.","Noisy: scooters, music and busy trattorias.","Ruidoso: motos, música y trattorias llenas."],
    ["Je weiter weg von der Via Toledo, desto steiler wird es.","The further from Via Toledo, the steeper it gets.","Cuanto más lejos de Via Toledo, más empinado."]] },
  "v-chiaia": { p: [40.8352, 14.2405], x: [
    ["Paare und alle, die gern bummeln und am Meer spazieren.","Couples and anyone who likes shopping and seaside walks.","Parejas y quienes disfrutan de las tiendas y del paseo junto al mar."],
    ["Aperitivo in den Gassen bei der Piazza dei Martiri, am Wochenende gut besucht.","Aperitivo in the lanes near Piazza dei Martiri, busy at weekends.","Aperitivo en las calles junto a Piazza dei Martiri, con gente los fines de semana."],
    ["Eher teuer, dafür flach und nah am Lungomare.","On the pricey side, but flat and close to the seafront.","Más bien caro, pero llano y cerca del paseo marítimo."]] },
  "v-vomero": { p: [40.8440, 14.2310], x: [
    ["Familien und alle, die nachts Ruhe wollen.","Families and anyone who wants quiet nights.","Familias y quien quiera noches tranquilas."],
    ["Gemütlich, mit Eisdielen und Fußgängerzone.","Relaxed, with ice-cream shops and a pedestrian street.","Tranquilo, con heladerías y zona peatonal."],
    ["In die Stadt geht es mit Seilbahn oder Metro. Prüfe, wann abends die letzte fährt.","You reach the centre by funicular or metro. Check the last one at night.","Al centro se baja en funicular o metro. Mira a qué hora sale el último."]] },
  "v-sanita": { p: [40.8585, 14.2480], x: [
    ["Neugierige, die das echte Neapel und die Katakomben sehen wollen.","Curious travellers who want real Naples and the catacombs.","Curiosos que buscan el Nápoles auténtico y las catacumbas."],
    ["Lebhafter Markt am Vormittag, abends ruhiger.","A lively market in the morning, calmer at night.","Mercado animado por la mañana, más tranquilo de noche."],
    ["Von der Brücke Ponte della Sanità führt ein Aufzug hinunter ins Viertel.","A lift takes you down into the district from the Ponte della Sanità bridge.","Un ascensor baja al barrio desde el puente Ponte della Sanità."]] },
  "v-posillipo": { p: [40.8050, 14.2040], x: [
    ["Wer Aussicht und Meer sucht und die Stadt schon kennt.","Anyone after views and sea who already knows the city.","Quien busca vistas y mar y ya conoce la ciudad."],
    ["Sehr ruhig, außer in den Fischlokalen von Marechiaro.","Very quiet, except for the seafood restaurants in Marechiaro.","Muy tranquilo, salvo los restaurantes de pescado de Marechiaro."],
    ["Es gibt keine Metro. Du brauchst Bus oder Taxi.","There is no metro. You need a bus or taxi.","No hay metro. Necesitas autobús o taxi."]] },
  "b-v-gotic": { p: [41.3830, 2.1765], x: [
    ["Beim ersten Besuch: Kathedrale, Rambla und Hafen erreichst du zu Fuß.","First-time visitors: cathedral, Rambla and harbour are walkable.","Primera visita: catedral, Rambla y puerto a pie."],
    ["Viele Bars, in engen Gassen oft laut bis in die Nacht.","Lots of bars, often noisy into the night in the narrow lanes.","Muchos bares, a menudo ruido hasta la madrugada en las calles estrechas."],
    ["Hier und auf der Rambla sind viele Taschendiebe unterwegs.","Pickpockets are common here and on the Rambla.","Aquí y en la Rambla hay muchos carteristas."]] },
  "b-v-born": { p: [41.3848, 2.1825], x: [
    ["Paare und alle, die gern essen und in kleine Läden schauen.","Couples and anyone who loves food and small shops.","Parejas y amantes de la comida y las tiendas pequeñas."],
    ["Weinbars und Tapas rund um Santa Maria del Mar.","Wine bars and tapas around Santa Maria del Mar.","Bares de vinos y tapas junto a Santa Maria del Mar."],
    ["Der Parc de la Ciutadella liegt gleich nebenan, gut für eine Pause.","Parc de la Ciutadella is right next door, good for a break.","El Parc de la Ciutadella está al lado, ideal para descansar."]] },
  "b-v-eixample": { p: [41.3930, 2.1640], x: [
    ["Fast alle: zentral, viele Hotels und gute Metro.","Almost everyone: central, many hotels and good metro links.","Casi todos: céntrico, muchos hoteles y buen metro."],
    ["Viele Restaurants. An den großen Straßen hörst du den Verkehr.","Plenty of restaurants. You will hear traffic on the main roads.","Muchos restaurantes. En las avenidas se oye el tráfico."],
    ["Die Wege sind flach, aber länger, als sie auf der Karte aussehen.","Streets are flat, but distances are longer than they look on the map.","Todo es llano, pero las distancias son mayores de lo que parecen en el mapa."]] },
  "b-v-gracia": { p: [41.4030, 2.1565], x: [
    ["Wer lieber unter Einheimischen ist als neben der Rambla.","Anyone who prefers locals to the Rambla crowds.","Quien prefiera el ambiente local al de la Rambla."],
    ["Die Plätze sind abends voll, etwa die Plaça del Sol.","The squares fill up in the evening, such as Plaça del Sol.","Las plazas se llenan por la noche, como la Plaça del Sol."],
    ["Mitte August ist die Festa Major. Dann ist es bunt und sehr laut.","The Festa Major is in mid-August: colourful and very loud.","A mediados de agosto es la Festa Major: colorida y muy ruidosa."]] },
  "b-v-poblesec": { p: [41.3735, 2.1640], x: [
    ["Wer Tapas mag und zentral wohnen will, aber nicht mitten im Trubel.","Tapas lovers who want to be central but away from the crowds.","Amantes de las tapas que quieren estar cerca del centro sin tanto bullicio."],
    ["Im Carrer de Blai reiht sich Bar an Bar.","Carrer de Blai is lined with one bar after another.","En el Carrer de Blai hay un bar tras otro."],
    ["Von der Metrostation Paral·lel fährt die Seilbahn auf den Montjuïc.","The funicular up Montjuïc leaves from Paral·lel metro station.","Desde la estación de Paral·lel sale el funicular a Montjuïc."]] },
  "b-v-poblenou": { p: [41.3995, 2.2010], x: [
    ["Familien und Strandfans.","Families and beach lovers.","Familias y amantes de la playa."],
    ["Entspannt: Terrassen auf der Rambla del Poblenou.","Laid-back: terraces on the Rambla del Poblenou.","Relajado: terrazas en la Rambla del Poblenou."],
    ["In die Altstadt fährst du mit der Metro (L4).","Take the metro (L4) to the old town.","Al casco antiguo se va en metro (L4)."]] }
};
for (const k in VIERTEL) GEO[k] = VIERTEL[k].p;
