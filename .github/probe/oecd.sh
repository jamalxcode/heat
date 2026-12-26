#!/bin/bash
# TEMPORARY: curl vs node, short vs long range, against the OECD. Prints only.
A='https://sdmx.oecd.org/public/rest/data/OECD.SDD.STES,DSD_STES@DF_FINMARK,4.0/CHN.M.IRLT.PA._Z._Z._Z._Z.N?startPeriod=2026-06&format=csvfile'
B='https://sdmx.oecd.org/public/rest/data/OECD.SDD.STES,DSD_STES@DF_FINMARK,4.0/CHN.M.IRLT.PA._Z._Z._Z._Z.N?startPeriod=2024-10&format=csvfile'
C='https://sdmx.oecd.org/public/rest/data/OECD.SDD.STES,DSD_STES@DF_FINMARK,4.0/CHN.M.IRLT.PA._Z._Z._Z._Z.N?lastNObservations=30&format=csvfile'
for i in 1 2; do for u in "$A" "$B" "$C"; do curl -s -m 60 -o o.txt -w "curl %{http_code} %{size_download}B ${u: -40}\n" "$u"; node -e 'fetch(process.argv[1]).then(async r=>console.log("node", r.status, (await r.text()).length, process.argv[1].slice(-40)))' "$u"; done; sleep 5; done
