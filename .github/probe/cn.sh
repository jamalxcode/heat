#!/bin/bash
# TEMPORARY: what each possible China yield source answers from a runner. Prints only.
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
show() { echo; echo "== $1"; shift; curl -sL -m 45 -A "$UA" -o out.bin -w 'HTTP %{http_code} %{size_download}B %{time_total}s %{content_type}\n' "$@" || echo "curl exit $?"; head -c 700 out.bin | tr -d '\r'; echo; }
show "ChinaBond searchYc POST (as the builder asks)" -X POST 'https://yield.chinabond.com.cn/cbweb-mn/yc/searchYc?xyzSelect=txy&&workTimes=2026-12-23&&dxbj=0&&qxll=0,&&yqqxN=N&&yqqxK=K&&ycDefIds=2c9081e50a2f9606010a3068cae70001,&&wrjxCBFlag=0&&locale=en_US'
show "ChinaBond searchYc POST with referer" -X POST -e 'https://yield.chinabond.com.cn/cbweb-mn/yield_main?locale=en_US' 'https://yield.chinabond.com.cn/cbweb-mn/yc/searchYc?xyzSelect=txy&&workTimes=2026-12-23&&dxbj=0&&qxll=0,&&yqqxN=N&&yqqxK=K&&ycDefIds=2c9081e50a2f9606010a3068cae70001,&&wrjxCBFlag=0&&locale=en_US'
show "ChinaBond searchYc GET" 'https://yield.chinabond.com.cn/cbweb-mn/yc/searchYc?xyzSelect=txy&workTimes=2026-12-23&dxbj=0&qxll=0,&yqqxN=N&yqqxK=K&ycDefIds=2c9081e50a2f9606010a3068cae70001,&wrjxCBFlag=0&locale=en_US'
show "ChinaBond bjlx (key tenors) " 'https://yield.chinabond.com.cn/cbweb-mn/yc/bjlx?xyzSelect=txy&dxbj=0&qxll=0,&yqqxN=N&yqqxK=K&ycDefIds=2c9081e50a2f9606010a3068cae70001&wrjxCBFlag=0&locale=en_US'
show "chinamoney (CFETS) closing yield curve history, 10y" 'https://www.chinamoney.com.cn/ags/ms/cm-u-bk-currency/ClsYldCurvHis?lang=EN&reference=1&bondType=CYCC000&startDate=2026-12-10&endDate=2026-12-26&termId=10&pageNum=1&pageSize=15'
show "chinamoney (CFETS) treasury yield curve, latest" 'https://www.chinamoney.com.cn/ags/ms/cm-u-bk-currency/ClsYldCurvCurvGO?lang=EN&reference=1'
show "Eastmoney China & US treasury yields" 'https://datacenter.eastmoney.com/api/data/get?type=RPTA_WEB_TREASURYYIELD&sty=ALL&st=SOLAR_DATE&sr=-1&token=894050c76af8597a853f5b408b759f5d&p=1&ps=5'
show "OECD long-term rates, China (monthly)" 'https://sdmx.oecd.org/public/rest/data/OECD.SDD.STES,DSD_STES@DF_FINMARK,4.0/CHN.M.IRLT.PA._Z._Z._Z._Z.N?startPeriod=2026-06&format=csvfile'
show "FRED China 10y (IMF monthly)" 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=INTGSBCNM193N'
