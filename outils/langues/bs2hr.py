# Bosniaque → croate : phrases entières à refaire, puis mots
import re
P='./'
LIG='''Iscrtavamo linije terena…|Crtamo linije igrališta…
Učitavanje nije uspjelo. Provjeri vezu i ponovo otvori stranicu.|Učitavanje nije uspjelo. Provjeri vezu i ponovno otvori stranicu.
Ovaj preglednik ne prikazuje 3D. Probaj sa novijim Chrome ili Safari.|Ovaj preglednik ne prikazuje 3D. Probaj s novijim Chromeom ili Safarijem.
32 lige, kupovi i reprezentacije|32 lige, kupovi i reprezentacije
bilans i transferi|pregled i transferi
Nivoi, bez kraja, izazov|Razine, bez kraja, izazov
Obuka|Vodič
Podešavanja|Postavke
Teren za igru|Igralište
Pogledaj primjer ponovo|Pogledaj primjer ponovno
Usporeni snimak|Usporena snimka
Tečno|Tečno
Srednje|Uravnoteženo
Igra mjeri koliko je tečna i sama podešava grafiku.|Igra mjeri koliko je tečna i sama prilagođava grafiku.
Bez sjenki, manje publike: najbrže.|Bez sjena, manje publike: najbrže.
Sjenke i odsjaji, srednja rezolucija.|Sjene i odsjaji, srednja razlučivost.
Puna rezolucija. Za noviji telefon.|Puna razlučivost. Za noviji telefon.
U igri mijenjaj pogled dugmetom gore desno, a zumiraj sa dva prsta.|U igri mijenjaj pogled gumbom gore desno, a zumiraj s dva prsta.
Usporeni snimak lijepih golova|Usporene snimke lijepih golova
Bez usporenog snimka|Bez usporenih snimki
Vrati normalan zum|Vrati normalni zum
Ono određuje lige u kojima možeš da počneš i tvoju reprezentaciju: mlada, kontinentalni turnir, Svjetsko prvenstvo.|Ono određuje lige u kojima možeš početi i tvoju reprezentaciju: mlada, kontinentalni turnir, Svjetsko prvenstvo.
Već imaš {0} {0|nastup|nastupa|nastupa} za reprezentaciju: sportsko državljanstvo je konačno.|Već imaš {0} {0|nastup|nastupa|nastupa} za reprezentaciju: sportsko državljanstvo je konačno.
Vilica|Čeljust
Talasi|Valovi
Traka oko ruke|Kapetanska vrpca
Tvoj igrač je izvodi poslije svakog svog gola.|Tvoj igrač to radi nakon svakog svog gola.
Gdje da počneš?|Gdje želiš početi?
Sa 21 godinom Evropa je obavezna. Sa 33 završavaš u Sjevernoj Americi ili Zalivu. Između toga odlučuju tvoje utakmice.|S 21 godinom Europa je obavezna. S 33 završavaš u Sjevernoj Americi ili Zaljevu. Između toga odlučuju tvoje utakmice.
Takmičenja|Natjecanja
Kup|Kup
Već igraš sa seniorima|Već igraš sa seniorima
Budi među prva 3 da bi ga igrao|Budi među prva 3 za nastup
Raz|Raz
Prva 2 idu gore: {0}.|Prva 2 idu gore: {0}.
Osvojili ste Kup.|Osvojili ste Kup.
Plasirali ste se. Ždrijeb stiže prije vaše prve utakmice.|Plasirali ste se. Ždrijeb je prije vaše prve utakmice.
Prvo moraš da potpišeš za evropski klub.|Prvo moraš potpisati za europski klub.
Budi među prvima u prvenstvu da bi igrao sljedeće sezone.|Budi među prvima u prvenstvu za nastup sljedeće sezone.
Glasnik Linije|Glasnik Linije
Protiv tebe tvoj rival: {0}|Protiv tebe tvoj suparnik: {0}
Kapitenska traka je sve bliže|Kapetanska vrpca je sve bliže
Tvoji dresovi se prodaju: +20% plate|Tvoji dresovi se prodaju: +20 % plaće
Gol donosi 25% više. Pobjeda također.|Gol donosi 25 % više. Pobjeda također.
Popunjeno|Popunjeno
Urađeno|Gotovo
{0} te je pozvala|{0}: pozvan si
Neutralan teren|Neutralni teren
na tabeli|na ljestvici
prosj. ocjena|prosj. ocjena
I protivnik daje golove, ali ti uvijek ostaje šansa da odgovoriš.|I protivnik zabija, ali uvijek ti ostaje prilika za odgovor.
Početi sve iznova?|Početi sve ispočetka?
Deset brzih vježbi, svaka sa primjerom. Možeš da staneš kad god hoćeš.|Deset brzih vježbi, svaka s primjerom. Možeš stati kad god želiš.
Nauči da igraš|Nauči igrati
Na drugoj strani je {0}.|Na drugoj strani je {0}.
Nosiš kapitensku traku.|Nosiš kapetansku vrpcu.
Ostalo ti je još {0} {0|šansa|šanse|šansi} da se vratiš.|Još {0} {0|prilika|prilike|prilika} za povratak.
Ostala ti je jedna šansa da se vratiš.|Još jedna prilika za povratak.
Trener: „Drugi gol i možemo da dišemo.“|Trener: „Drugi gol i možemo disati.“
Trener: „Svuda kasnimo. Idemo da stignemo!“|Trener: „Svugdje kasnimo. Idemo ih stići!“
Gol: {0} ({1}). Naš golman {2} gubi loptu, a mreža je prazna.|Gol: {0} ({1}). Naš vratar {2} gubi loptu, a mreža je prazna.
{0} siječe pas, dodavao je {1}|{0} presijeca pas, dodavao je {1}
{0} vadi šut vrhovima rukavica, pucao je {1}|{0} brani vrhovima prstiju, pucao je {1}
{0}: šut završava napolju|{0}: šut završava vani
Pas odlazi napolje|Pas odlazi van
Daješ gol iz penala!|Zabijaš svoj jedanaesterac!
Promašuješ penal.|Promašuješ jedanaesterac.
Penal izvodi {0}, ekipa {1}.|Jedanaesterac izvodi {0}, momčad {1}.
Napuštena utakmica se ne računa: igrat ćeš je ponovo.|Napuštena utakmica se ne računa: igrat ćeš je ponovno.
Bilans sezone {0}|Pregled sezone {0}
Imaš 33 godine: posljednja avantura, u Sjevernoj Americi ili Zalivu.|Imaš 33 godine: posljednja avantura, u Sjevernoj Americi ili Zaljevu.
+2 poena napretka.|+2 boda napretka.
Dvoboj strijelaca, protivnik: {0}|Dvoboj strijelaca, protivnik: {0}
Pravac Evropa|Smjer Europa
Hvala ti, {0}! Tvoja karijera je završena, godine: {1}. Možeš da počneš novu, i za drugu zemlju ako hoćeš.|Hvala ti, {0}! Tvoja karijera je završena, godine: {1}. Možeš početi novu, i za drugu zemlju ako želiš.
Okači kopačke|Objesi kopačke
Blizu gola se sama namješta. Ovo dugme bira umjesto nje.|Blizu gola se sama namjesti. Ovaj gumb bira umjesto nje.
Korner!|Korner!
Možeš da joj se vratiš iz menija Obuka.|Možeš joj se vratiti iz izbornika Vodič.
Golman ju je uhvatio|Vratar ju je uhvatio
Lopta se još kotrlja? Crtaj nastavak od onoga ko će je primiti.|Lopta se još kotrlja? Crtaj nastavak od onoga tko će je primiti.
Predomislio si se?|Predomislio si se?
Vrati se na loptu i pusti. Neko već trči? Pošalji drugog.|Vrati se na loptu i pusti. Netko već trči? Pošalji drugoga.
Žuti krug: ofsajd|Žuti krug: zaleđe
Sačekaj da opet bude bijel, pa mu dodaj.|Pričekaj da opet bude bijel, pa mu dodaj.
Broj na ivici ekrana|Broj na rubu zaslona
Dodirni ekran da preskočiš|Dodirni zaslon za preskakanje
Saigrač koji je dalje: dodirni ga i dobija pas.|Suigrač koji je dalje: dodirni ga i dobiva pas.
Znaš da igraš|Znaš igrati
Pusti da otkažeš|Pusti za poništavanje
Možeš da šutiraš!|Možeš pucati!
Pas otkazan|Pas poništen
Makazice!|Škarice!
Makazice|Škarice
Prevaren!|U prazno!
Sa felšom|S felšom
Kašičica|Kašica
Spoljnom|Vanjskom
Lelujavi|Lelujavi
u vazduhu|u zraku
Sječena|S rotacijom
Postigni gol iz prvog pokušaja|Zabij iz prvog pokušaja
Pogledaj akciju ponovo|Pogledaj akciju ponovno
Osvojio si finale. Ostalo je još zvjezdica i režim bez kraja.|Osvojio si finale. Ostalo je još zvjezdica i način bez kraja.
Početna|Početna
Ova oprema važi van klupske karijere.|Ova oprema vrijedi izvan klupske karijere.
{0} {0|zvjezdica|zvjezdice|zvjezdica} iz 25 nivoa. Ova oprema važi van klupske karijere.|{0} {0|zvjezdica|zvjezdice|zvjezdica} iz 25 razina. Ova oprema vrijedi izvan klupske karijere.
Glečer|Ledenjak
Roze|Ružičasta
Lopta tačno između nogu mirnog igrača odbrane je „kroz noge“. Na metar od njega je „za dlaku“.|Lopta točno između nogu mirnog braniča je „kroz noge“. Na metar od njega je „za dlaku“.
Crtaj od lopte. Završi u golu da šutneš. Brza linija daje snažan šut.|Crtaj od lopte. Završi u golu za šut. Brza linija daje snažan šut.
Pas je na putu? Crtaj nastavak od primaoca: igra bez prijema.|Pas je na putu? Crtaj nastavak od primatelja: igra bez prijema.
Raširi dva prsta da se približiš, skupi ih da se udaljiš. Ikona kamere mijenja pogled.|Raširi dva prsta za približavanje, skupi ih za udaljavanje. Ikona kamere mijenja pogled.
Kraj|Kvart
Bosi, oseka|Bosi, za oseke
Padao je snijeg cijelu noć|Snijeg je padao cijelu noć
Dovoljna je jedna linija|Dovoljna je jedna linija
Postigni gol sa samo jednim pasom|Zabij uz samo jedan pas
Crtaj preko živog zida, bez žurbe: lopta se diže. Onda šutiraj prije odskoka.|Crtaj preko živog zida, bez žurbe: lopta se diže. Zatim pucaj prije odskoka.
Ovdje vrijeme teče usporeno. Sačekaj prostor.|Ovdje vrijeme teče usporeno. Pričekaj prostor.
Presing|Pritisak
Igrač odbrane juri na tebe. Crtaj brzo.|Branič juri na tebe. Crtaj brzo.
Terenac|Terenac
U kontranogu|Kriva noga
Sačekaj pun prsten, pa prođi dalje od njega.|Pričekaj pun prsten, pa prođi dalje od njega.
Trči kuda ti hoćeš, da se otvori.|Trči kamo ti želiš, da se otvori.
Kreni od onoga ko će primiti: igra bez čekanja.|Kreni od onoga tko će primiti: igra bez čekanja.
Lopta se kotrlja: crtaj nastavak od onoga ko je prima|Lopta se kotrlja: crtaj nastavak od onoga tko je prima
Lopta se kotrlja: pritisni onoga ko je prima|Lopta se kotrlja: pritisni onoga tko je prima
Lopta ide tamo gdje linija završi: ciljaj ugao.|Lopta ide tamo gdje linija završi: ciljaj kut.
Ciljaj ugao, daleko od golmana.|Ciljaj kut, daleko od vratara.
Od lopte do ugla gola|Od lopte do kuta gola
Golman se baca nasumice na jednu stranu: izbjegavaj sredinu.|Vratar se baca nasumce na jednu stranu: izbjegavaj sredinu.
Bliže stativi, ali u okviru gola.|Bliže stativi, ali unutar gola.
Igrač odbrane zatvara direktan put|Branič zatvara izravan put
Pozicioni napad|Pozicijski napad
Centaršut|Ubačaj
Dva na jednog|Dva na jednoga
Ofsajd zamka|Zamka zaleđa
Golman daleko od gola|Vratar daleko od gola
Preklapanje|Preklapanje
Pozicioni napad, njihov blok je postavljen.|Pozicijski napad, njihov blok je postavljen.
Pozicioni napad, njihova sredina kasni.|Pozicijski napad, njihov vezni red kasni.
Tvoj golman ima loptu. Krećemo skroz od pozadi.|Tvoj vratar ima loptu. Krećemo skroz straga.
Prodor sa {0|lijeve|desne} strane, centaršut stiže na tebe!|Prodor s {0|lijeve|desne} strane, ubačaj stiže na tebe!
Traže te leđima ka golu, uz tebe je igrač odbrane.|Traže te leđima prema golu, uz tebe je branič.
Pogrešili su u izgradnji, lopta je naša!|Pogriješili su u izgradnji, lopta je naša!
Loše ispucavanje, lopta je na ivici šesnaesterca.|Loše ispucavanje, lopta je na rubu šesnaesterca.
Niko ne izlazi na tebe. Šutiraj ili dodaj u stranu.|Nitko ne izlazi na tebe. Pucaj ili dodaj u stranu.
Dva na jednog! Veži igrača odbrane, pa dodaj u pravom trenutku.|Dva na jednoga! Veži braniča, pa dodaj u pravom trenutku.
Igraju na ofsajd, vrlo visoko. Sačekaj da se napadač vrati, pa ga pošalji.|Igraju na zaleđe, vrlo visoko. Pričekaj da se napadač vrati, pa ga pošalji.
Dosuđen faul, raspravljaju se sa sudijom. Igraj brzo!|Dosuđen prekršaj, raspravljaju se sa sucem. Igraj brzo!
Slobodan udarac odmah, okrenuli su leđa!|Slobodni udarac odmah, okrenuli su leđa!
Korner sa {0|lijeve|desne} strane. Niko ne čuva ivicu šesnaesterca.|Korner s {0|lijeve|desne} strane. Nitko ne čuva rub šesnaesterca.
Talenat|Talent
Starter|Prvotimac
Tvoj golman je izgubio loptu blizu gola. Sa njim igraj brzo i kratko.|Tvoj vratar je izgubio loptu blizu gola. S njim igraj brzo i kratko.
Falilo je par centimetara.|Nedostajalo je par centimetara.
Sam pred golmanom: šutiraj ili ga predribluj|Sam pred vratarom: pucaj ili ga predribliraj
Dribluj po krilu, pa centriraj|Dribliraj po krilu, pa ubaci
Dribluj ka igraču odbrane, pa dodaj|Dribliraj prema braniču, pa dodaj
Drži, pa crtaj: dribluješ|Drži, pa crtaj: dribliraš
Dodaj onome ko je najslobodniji|Dodaj onome tko je najslobodniji
Dodaj onome ko trči po krilu|Dodaj onome tko trči po krilu
Linija mora da završi u golu|Linija mora završiti u golu
Kontranapad! Pozadi su samo dvojica.|Kontranapad! Straga su samo dvojica.
Kontranapad! Pozadi su samo trojica.|Kontranapad! Straga su samo trojica.
Korner za {0}, {1} boksuje loptu|Korner za {0}, {1} boksa loptu
{0} šutira slobodnjak u živi zid|{0} puca slobodni udarac u živi zid
{0} za malo promašuje gol|{0} za dlaku promašuje gol
Opasan centaršut, {0}. Niko ne stiže|Opasan ubačaj, {0}. Nitko ne stiže
{0} ubrzava, {1} čisti u posljednji čas|{0} ubrzava, {1} čisti u zadnji čas
{0} traži ruku, sudija pušta igru|{0} traži ruku, sudac pušta igru
{0} se čarka sa svojim čuvarom|{0} se čarka sa svojim čuvarom
Daj dva gola svojim igračem|Zabij dva gola svojim igračem
Neka saigrač postigne gol|Neka suigrač zabije
Gol poslije bar 2 pasa|Gol nakon barem 2 pasa
Iskoristi polovinu šansi|Iskoristi pola prilika
Prvi het-trik|Prvi hat-trick
Šampion|Prvak
{0} dobija dvoboj, iza ostaje {1}|{0} dobiva dvoboj, iza ostaje {1}
Derbi dobija {0}|Derbi dobiva {0}
{0} ćuti, {1} se smiješi|{0} šuti, {1} se smiješi
Ovog puta {0} se smije posljednji|Ovaj put {0} se smije zadnji
Ući u viši rang: {0}|Ući u viši rang: {0}
Šahovnica|Šahovnica
Preliv|Prijelaz
Lenta|Dijagonala
Prvi nastup za reprezentaciju|Prvi nastup za reprezentaciju
Kostarika|Kostarika
Evropsko prvenstvo|Europsko prvenstvo
Mlado Evropsko prvenstvo|Mlado Europsko prvenstvo
Punđa|Punđa
Čirokana|Irokeza
Šiške|Šiške
Skok sa okretom|Skok s okretom
Kondicioni trener|Kondicijski trener
Dvjesto djece tamo uči svoju liniju.|Dvjesto djece ondje uči svoju liniju.
Škola fudbala sa tvojim imenom|Škola nogometa s tvojim imenom
Nema više igranja između automobila.|Nema više igranja između automobila.
Ćuti|Budi suzdržan
Izađi da razgovaraš|Izađi razgovarati
Veče pred utakmicu. Neki saigrači izlaze.|Večer prije utakmice. Neki suigrači izlaze.
Sjajno veče, teško jutro.|Sjajna večer, teško jutro.
Dijete u bolnici sanja da te upozna.|Dijete u bolnici sanja o susretu s tobom.
Spava sa njim.|Spava s njim.
Izvođač slobodnjaka ti prepušta izbor: ko šutira na sljedećoj utakmici?|Izvođač slobodnih udaraca prepušta ti izbor: tko puca na sljedećoj utakmici?
Cijele sedmice vježbaš potez.|Cijeli tjedan vježbaš pokret.
Klinac iz akademije drhti pred debi.|Klinac iz akademije drhti pred debi.
Ulazi i sve radi kako treba.|Ulazi i sve mu polazi za rukom.
Marka pahuljica želi tvoje lice na kutijama.|Marka žitarica želi tvoje lice na kutijama.
Saigrači ti poklanjaju ogromnu činiju.|Suigrači ti daruju golemu zdjelu.
Trener više voli da te vidi na terenu.|Trener te radije vidi na terenu.
{0} kaže: „Vidjet ćemo ko je od nas dvojice bolji.“|{0} kaže: „Vidjet ćemo tko je od nas dvojice bolji.“
Isjecaš članak i kačiš ga u ormarić.|Izrezuješ članak i vješaš ga u ormarić.
Sedmica derbija. U kafiću neće da platiš: „Računamo na tebe.“|Tjedan derbija. U kafiću ne smiješ platiti: „Računamo na tebe.“
Reci ljekaru|Reci liječniku
Trener traži da više igraš odbranu.|Trener traži da se više braniš.
Već te porede sa velikanima.|Već te uspoređuju s velikanima.
Utakmica zaredom sa golom: {0}. Već te porede sa velikanima.|Utakmica zaredom s golom: {0}. Već te uspoređuju s velikanima.
Ništa nije gotovo. Treneru se to sviđa.|Ništa nije gotovo. Treneru se to sviđa.
Uzmi dva slobodna dana|Uzmi dva slobodna dana
Fotografija je na naslovnoj strani lokalnih novina.|Fotografija je na naslovnici lokalnih novina.
Prva uspješna šala poslije mjesec dana.|Prva uspjela šala nakon mjesec dana.
Prijatelj iz djetinjstva želi da otvori restoran. Fali mu novca.|Prijatelj iz djetinjstva želi otvoriti restoran. Nedostaje mu novca.
Selektor je bio na tribini na posljednjoj utakmici.|Izbornik je bio na tribini na prošloj utakmici.
Uradi sve da zablistaš|Učini sve da zablistaš
Baš to je došao da vidi.|Upravo to je došao vidjeti.
Idi da pjevaš sa njima|Idi pjevati s njima
Pjevaš falš. Oduševljeni su.|Pjevaš krivo. Oduševljeni su.
Na sljedećoj utakmici bit će kiše. Koji krampon?|Na sljedećoj utakmici bit će kiše. Koji čepovi?
Stojiš na nogama dok se drugi klizaju.|Stojiš na nogama dok drugi klizaju.
Veče pred finale. Svlačionica ćuti.|Večer prije finala. Svlačionica šuti.
Niko se ne smije. Dugo veče.|Nitko se ne smije. Duga večer.
Pusti snimak porodica|Pusti snimku obitelji
Niko ne vjeruje da možeš da pobijediš: {0}.|Nitko ne vjeruje u vašu pobjedu, protivnik: {0}.
Svi su ga pročitali. Niko ništa nije rekao.|Svi su ga pročitali. Nitko ništa nije rekao.
Okači članak u svlačionici|Objesi članak u svlačionici
„Nemamo šta da izgubimo“|„Nemamo što izgubiti“
Mladi napadač te pita za tvoje tajne.|Mladi napadač pita te za tajne.
Ove sezone: {0} osvojenih bodova, najviše {1}.|Ove sezone: osvojeno bodova {0}, najviše {1}.
Klub te želi zadržati: bolje plaćen ugovor, ali bez odlaska ovog ljeta.|Klub te želi zadržati: bolji ugovor, ali bez odlaska ovoga ljeta.
Klub je na samom dnu tabele. Navijači traže objašnjenje.|Klub je na samom dnu ljestvice. Navijači traže objašnjenje.
Klub je doveo još jednog napadača. Štampa najavljuje duel.|Klub je doveo još jednog napadača. Tisak najavljuje dvoboj.
Podjela bodova|Podjela bodova
Veče za zaborav: {0}|Večer za zaborav: {0}
{0} puca na penalima|{0} posustaje na jedanaestercima
Okrutni penali: {0} ispada|Okrutni jedanaesterci: {0} ispada
{0} prolazi poslije penala|{0} prolazi nakon jedanaesteraca
{0} daje odlučujući pas|{0} daje odlučujući pas
Predstava koju daje {0}|Predstava koju daje {0}
Penali {0}–{1}|Jedanaesterci {0}–{1}
Penali: {0}–{1}|Jedanaesterci: {0}–{1}
Penali!|Jedanaesterci!
Penal {0}|Jedanaesterac {0}
iz penala|iz jedanaesterca
Faul u šesnaestercu, penal! Ti izvodiš.|Prekršaj u šesnaestercu, jedanaesterac! Ti izvodiš.
Ruka u šesnaestercu! Penal za nas.|Ruka u šesnaestercu! Jedanaesterac za nas.
Penal! Ti šutiraš.|Jedanaesterac! Ti pucaš.
Penal!|Jedanaesterac!
Penal|Jedanaesterac
šutem iz daljine|šutem iz daljine
Sa savjetima|Sa savjetima
{0} spasava bod|{0} spašava bod
{0} spasava na gol-liniji|{0} spašava na gol-crti
Izjednačeno, još {0} {0|šansa|šanse|šansi} za vođstvo.|Izjednačeno, još {0} {0|prilika|prilike|prilika} za vodstvo.
Izjednačeno, još jedna šansa za vođstvo.|Izjednačeno, još jedna prilika za vodstvo.
Od 2 do 7 šansi po utakmici da postigneš gol.|Od 2 do 7 prilika za gol po utakmici.'''
L={}
def coupe(l): # séparateur : le « | » qui n'est pas entre accolades
    n=0
    for i,c in enumerate(l):
        if c=='{': n+=1
        elif c=='}': n-=1
        elif c=='|' and not n: return l[:i],l[i+1:]
    raise SystemExit(l)
for l in LIG.split('\n'): a,b=coupe(l); L[a]=b
M=r'''igrača odbrane→braniča;Igrača odbrane→Braniča;igraču odbrane→braniču;igrač odbrane→branič;Igrač odbrane→Branič;leđa odbrane→leđa obrane;
evropsk→europsk;Evropsk→Europsk;Evrop→Europ;golmanu→vrataru;golmanom→vratarom;golmana→vratara;golman→vratar;Golman→Vratar;ofsajdu→zaleđu;ofsajda→zaleđa;ofsajd→zaleđe;Ofsajd→Zaleđe;
odbran→obran;Odbran→Obran;saigrač→suigrač;Saigrač→Suigrač;Kapiten→Kapetan;kapiten→kapetan;Tabela→Ljestvica;tabel→ljestvic;takmičenj→natjecanj;
\bpoena\b→boda;\bpoen\b→bod;Nivoi→Razine;nivoi→razine;\bNivo\b→Razina;\bnivo\b→razina;nivoa→razina;nivou→razini;ekipa→momčad;Ekipa→Momčad;ekipi→momčadi;Ekipi→Momčadi;ekipe→momčadi;ekipu→momčad;
poslije→nakon;Poslije→Nakon;Šansa→Prilika;Šanse→Prilike;šansi→prilika;šansa→prilika;šanse→prilike;šutira→puca;Šutiraj→Pucaj;šutiraj→pucaj;Slobodan udarac→Slobodni udarac;slobodan udarac→slobodni udarac;
Faul→Prekršaj;faul→prekršaj;\bka\b→prema;Postigni gol→Zabij;tačno→točno;centaršut→ubačaj;ponovo→ponovno;Ponovo→Ponovno;Zaliv→Zaljev;dobija→dobiva;sedmic→tjedn;Španij→Španjolsk;Rumunija→Rumunjska;Holandija→Nizozemska;Švajcarska→Švicarska;Južna Koreja→Južna Koreja;Okeanija→Oceanija;
plate po→plaće po;Plata→Plaća;plata→plaća;10%→10 %;Niko→Nitko;niko→nitko;\bsa (?=[bcčćdđfghjklmnprtv{0-9])→s ;\bSa (?=[bcčćdđfghjklmnprtv{0-9])→S ;posljednj→posljednj;Svuda→Svugdje;Rival→Suparnik;rival→suparnik;golove i→golove i;Kopačke→Kopačke'''
R=[tuple(x.split('→')) for x in M.replace('\n','').split(';') if x]
o=[]
for l in open(P+'bs.txt').read().split('\n'):
    if l in L: o.append(L.pop(l)); continue
    if l[:1]!='@':
        for a,b in R: l=re.sub(a,b,l)
        l=re.sub(r'\bs (?=[sšzž])','sa ',l)
    o.append(l)
open(P+'hr.txt','w').write('\n'.join(o)); print('non trouvées :',list(L)[:20])
s=open(P+'hr.txt').read()
for a,b in [('Osam momčad,','Osam momčadi,'),('Sljedeći razina','Sljedeća razina'),('{0|bod|boda|boda}','{0|bod|boda|bodova}'),('zaključan\n','zaključana\n'),('Što je razina viši, to je skuplji.','Što je razina viša, to je skuplja.'),('Pređi točno','Prijeđi točno'),('ciljaj ugao','ciljaj kut'),('Kašica','Podbačaj'),('pušta loptu da prođe','propušta loptu'),('Ovdje sam da dajem golove','Ovdje sam da zabijam golove'),('Traže da napišeš knjigu o svojoj karijeri','Nude ti da napišeš knjigu o karijeri'),('visoko: iza njih ima mjesta','visoko: iza leđa ima mjesta')]:
    assert a in s or b in s,a
    s=s.replace(a,b)
open(P+'hr.txt','w').write(s)
