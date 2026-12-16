# MISIJA · Krātuve 48 stundām

[Uzstādīt Cloudflare kontā](https://deploy.workers.cloudflare.com/?url=https://github.com/cadet-tools/misija/tree/main/cloud)

1. Pieslēdzies CADET Cloudflare kontam ar Workers Free. Apstiprini GitHub savienojumu un izveido atsevišķu projektu, piemēram, `cadet-misija`. Esošo spēles repozitoriju atstāj nemainītu.
2. Atstāj KV piesaisti `MAPS`. Laukā `UPLOAD_CODE` ievadi jaunu slepenu kodu, piemēram, 32 nejaušus latīņu burtus un ciparus. Saglabā to paroļu pārvaldniekā. Šim nolūkam nekad neizmanto konta paroli vai API atslēgu. Ja lauks neparādās, pēc izvietošanas atver Worker → Settings → Variables and Secrets → Add → Secret un pievieno `UPLOAD_CODE`. Saglabā ar Deploy.
3. Atver Worker adresi, kas beidzas ar `.workers.dev`. Teksts “Krātuve pieslēgta” apliecina, ka ir konfigurēti abi iestatījumi. Ja trūkst MAPS, sadaļā Storage & databases → Workers KV izveido krātuvi un Worker sadaļā Bindings pievieno KV Namespace ar mainīgā nosaukumu MAPS.
4. [Vadītāja panelī](https://cadet-tools.github.io/misija/vaditajs.html) pievieno karti no ierīces, izveido distanci un atver “Starts”. Ja distance ietilpst QR, papildu glabātuve nav nepieciešama. Citādi atver “Viens QR visai grupai”, ievadi Worker adresi un kodu. Pēc augšupielādes pārbaudi QR telefonā un izdrukā to. Kopīgo tikai QR. Augšupielādes kodu drīkst zināt uzticami vadītāji.
5. Lejupielāde ir pieejama 48 stundas pēc augšupielādes. [KV izmaiņas](https://developers.cloudflare.com/kv/concepts/how-kv-works/) citur var būt redzamas pēc minūtes vai ilgāk. Dalībniekiem pirmreizējai ielādei vajag internetu. Atvērtās kopijas paliek ierīcēs. Pēc distances labošanas sagatavo jaunu QR. Vecais QR turpina atvērt iepriekšējo versiju līdz tās termiņa beigām.

Šifrēšana notiek ierīcē ar AES-GCM. Maksimālais spēles JSON izmērs ir 3 000 000 baitu. QR satur atšifrēšanas atslēgu, bet ne augšupielādes kodu. Krātuve paredzēta tikai šīs spēles datiem. Ja kods noplūst, maini to Cloudflare. Pārbaudi [Workers KV Free limitus](https://developers.cloudflare.com/kv/platform/pricing/). Tos dala visi viena konta projekti. R2, maksas plāns un domēna pārnešana nav vajadzīga.
