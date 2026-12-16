# MISIJA · QR rogainings

[Spēles sākums](https://cadet-tools.github.io/misija/) · [Vadītāja panelis](https://cadet-tools.github.io/misija/vaditajs.html)

Izplāno maršrutu, atzīmējies kontrolpunktos un atgriezies finišā laikā. Dalībnieki var spēlēt individuāli vai komandā ar vienu telefonu. Spēle darbojas GitHub Pages bez kontiem un atsevišķa servera.

## Sagatavošana vadītājam

1. Atver iestatījumus. Pirmajā apmeklējumā pārlūks izveido savu misijas atslēgu. Norādi nosaukumu, ilgumu, soda punktus un atzīmēšanās veidu. Tālruņa numurs nav obligāts. To redzēs ikviens, kam pieejama starta saite vai fails.
2. Vari izmēģināt paraugu “Operācija VĒJŠ” ar 14 kontrolpunktiem Vējiņu kausa kartē. Citai vietai izvēlies savu JPG, PNG vai WebP karti. Tiek izveidota jauna misijas atslēga. Pirms kartes nomaiņas eksportē vecos rezultātus.
3. Izvēlnē virs kartes izvēlies startu un finišu vai KP. Noklikšķini kartē. Izvēlies “+ Jauns KP”, lai pievienotu nākamo. Rediģē objekta nosaukumu, vietu un meklēšanas norādi. Punktu vērtības un ziņas ir tabulā zem kartes.
4. GPS režīmam kartē atzīmē vismaz trīs plaši izvietotas, uz vienas taisnes neesošas vietas ar zināmām WGS84 koordinātām. Ievadi platumu un garumu decimālgrādos. Pievieno vismaz ceturto punktu novirzes novērtēšanai. Piesaiste ir lineāra un paredzēta lokālām kartēm. Pirms spēles pārbaudi punktus dabā. Tikai QR režīmā piesaiste nav obligāta.
5. Jaunā distancē jautājumu nav. Izvēlies skaitu līdz 100 un aizpildi jautājumus vai ielādē paraugus. Katram var noteikt atbildes veidu, mēģinājumu skaitu un atlīdzību.
6. Saglabā. Izdrukā kontrolpunktus un izvieto tos distancē. Ja nomaini atslēgu, izdrukā jaunus kodus.
7. Cilnē “Starts” parādi starta QR. Maza spēle ietilpst vienā kodā. Lielākai kartei izvēlies “Kopīgot ar vienu QR” un atstāj vadītāja cilni atvērtu, kamēr dalībnieki pievienojas. Nepieciešams internets un savstarpēji sasniedzamas ierīces. Savienojumu palīdz izveidot PeerJS Cloud un Google STUN. Ja tīkls bloķē WebRTC, atver spēles skeneri un izvēlies QR secību. Lielai kartei secība var ilgt vairākas minūtes. Rezerves variants ir JSON fails.

## Spēle un rezultāti

- Dalībnieks atver spēli ar internetu, noskenē starta QR, izvēlas segvārdu un sagaida bezsaistes gatavību. GPS režīmā tuvuma signāls pēc izvēles brīdina par neapmeklētu KP. Tas neapstiprina punktu automātiski.
- Notikumu cilnē vari izveidot kodu papildlaikam, operatora īpašības lietojumiem, bonusa punktiem vai dubultiem punktiem par nākamo KP. Kods darbojas bez interneta vienreiz vienā spēles gaitā.
- Finišā vadītājs skenē rezultātu QR vai ielīmē rezultāta kodu. Eksportē tabulu CSV failā. Vienā vadītāja pārlūkā ir viena aktīvā konfigurācija. Pēc starta nemaini iestatījumus, izmanto notikumu kodus.
- Progress un rezultāti paliek ierīcēs. Pārlūka datu dzēšana tos izdzēsīs. Saite un spēles fails ietver konfigurāciju. Izmanto segvārdus, augšupielādē tikai kartes, kuras drīksti izplatīt, un atver failus no uzticama vadītāja. Kontrolsummas palīdz atpazīt kļūdas. Publisks klienta kods negarantē aizsardzību pret tīšu rezultātu maiņu.

## Tehniski

Kamerai un GPS vajadzīgs HTTPS vai localhost. Lokāli lieto `python3 -m http.server 8000`. Mainot failus, atjaunini bezsaistes versiju failā assets.js. Paraugkartes “Vējiņu kauss 2026” autors ir kartē norādītais Gustavs Švalbe. Saglabā kartē redzamās avotu norādes.

Izstrādātājs · CADET.LV · cadet.lv@gmail.com · [Par rīku un privātuma politika](par.html)

PeerJS 1.5.5 · [MIT licence](peer-license.txt)
