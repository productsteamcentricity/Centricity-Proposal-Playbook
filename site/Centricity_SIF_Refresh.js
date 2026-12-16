// ============================================================================
//  Centricity_SIF_Refresh.js   —   SIF (Specialised Investment Funds) refresh
//  Universe : the Products team's SIF Master List (row set, AMC prefixes, IRR bands).
//  Perf     : the monthly SIF Monitor, baked in by tools/merge_sif_monitor.js (as on: DATA_DATES.sif below).
//
//  Runs AFTER Centricity_IRR_Offshore.js, so it wins last. It:
//   (1) Removes ALL pre-existing product_class==="SIF" rows, AND removes SIF
//       long-short funds that were mis-filed in the base data as ordinary
//       "Mutual Fund" rows under Equity/Hybrid (Large Cap, Mid Cap, etc.) —
//       matched precisely by the Excel scheme names. GIFT City long/short &
//       absolute-return funds and stocks (Sapphire Foods, Optimus Finance) are
//       NOT SIFs and are left untouched.
//   (2) Adds the SIF rows below — every SIF now sits ONLY under Equity/Hybrid SIF.
//       Expected-return range -> irr_low/irr_high; exit load -> exit_load.
//       Actual returns (r1m/r3m/r6m/si/aum/inception) are BAKED IN as on the
//       date in DATA_DATES.sif — re-bake each month with:
//         node tools/merge_sif_monitor.js "<SIF Monitor_<date>.xlsx>" --as-on "<date>" --nav-date YYYY-MM-DD --apply
//       The monitor's SINCE INCEPTION is absolute. A SIF one year old or more stores it as a yearly rate with
//       si_abs: false; a younger one keeps the absolute figure, which the page marks "#" (H.isAbsoluteSi; D123).
//   (2a) Direct plans (D130): SIF_DIRECT below, keyed by the SIF row name, holds the Direct figures (r1m/r3m/r6m/si,
//       si_abs; an explicit null = no figure, the page shows a dash). It is copied into window.DIRECT_PERF on every
//       load, only for keys that are SIF row names, so the Regular/Direct switch (H.toDirect) shows them. It is
//       never part of index.html's inline DIRECT_PERF block. Re-bake each month with:
//         node tools/merge_sif_direct.js "<SIF Direct.xlsx>" --regular "<SIF Regular.xlsx>" --as-on "<date>" --nav-date YYYY-MM-DD --apply
//       (no Direct file that month: the same tool with --clear, so a dash shows instead of last month's figures).
//   (3) Registers REFRESH.parseSif, which backs the Section 7 "SIF Monitor"
//       card — the same parser merge_sif_monitor.js runs, so an upload and a
//       bake of one file produce identical data. Users can upload a monitor as
//       on any date they like; the picker beats the file name beats the file.
//
//  Keep deployed next to index.html. Fold the rows into the embedded
//  window.MASTER at the next clean refresh, then delete this file.
// ============================================================================
(function () {
  try {
    var SIF = [{"name":"Edelweiss Altiva Equity Ex-Top 100 Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.13,"irr_high":0.15,"aum":1802.1693,"r1m":0.09461800000000001,"r3m":-0.034408,"r6m":null,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.08238,"expense":null,"inception":"2026-06-08","fund_mgr":null,"exit_load":"0.50% on or before 90D, Nil after 90D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Edelweiss","sif_raw":"Altiva Equity Ex-Top 100 Long-Short Fund-Reg(G)"},{"name":"Edelweiss Altiva Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":13122.4396,"r1m":0.018915,"r3m":0.001367,"r6m":0.043693,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.09520478166041157,"expense":null,"inception":"2025-10-20","fund_mgr":null,"exit_load":"0.50% on or before 30D, NIL after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Edelweiss","sif_raw":"Altiva Hybrid Long-Short Fund-Reg(G)","si_abs":false},{"name":"Aditya Birla Apex Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":844.8857,"r1m":0.025154,"r3m":0.025421,"r6m":0.091388,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.10121000000000001,"expense":null,"inception":"2026-03-25","fund_mgr":null,"exit_load":"0.50% on or before 90D, Nil after 90D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Aditya Birla","sif_raw":"Apex Hybrid Long-Short Fund-Reg(G)"},{"name":"Union Arthaya Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":149.9211,"r1m":0.11003399999999999,"r3m":0.070629,"r6m":0.076041,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.07489,"expense":null,"inception":"2026-05-25","fund_mgr":null,"exit_load":"1% on or before 1Y, Nil after 1Y","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Union","sif_raw":"Arthaya Equity Long Short Fund-Reg(G)"},{"name":"Bandhan Arudha Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":156.581281093,"r1m":0.067034,"r3m":0.014555,"r6m":0.0613,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.0665,"expense":null,"inception":"2026-03-24","fund_mgr":null,"exit_load":"0.50% on or before 30D, Nil after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Bandhan","sif_raw":"Arudha Equity Long-Short Fund-Reg(G)"},{"name":"Bandhan Arudha Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":198.081991235,"r1m":0.006826,"r3m":0.011200000000000002,"r6m":0.033554,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.0473,"expense":null,"inception":"2026-01-28","fund_mgr":null,"exit_load":"NIL","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Bandhan","sif_raw":"Arudha Hybrid Long-Short Fund-Reg(G)"},{"name":"ITI Diviniti Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":239.1235,"r1m":0.10353899999999999,"r3m":0.004307,"r6m":0.030742,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":-0.061094,"expense":null,"inception":"2025-12-01","fund_mgr":null,"exit_load":"Nil upto 10% of units and 0.50% for remaining units on or before 6M, Nil after 6M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"ITI","sif_raw":"Diviniti Equity Long Short Fund-Reg(G)"},{"name":"360 One DynaSIF Active Asset Allocator Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":453.829454697866,"r1m":0.008947,"r3m":-0.013271999999999999,"r6m":0.022344,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.03864,"expense":null,"inception":"2026-03-25","fund_mgr":null,"exit_load":"0.50% on or before 3M, Nil after 3M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"360 One","sif_raw":"DynaSIF Active Asset Allocator Long-Short Fund-Reg(G)"},{"name":"360 One DynaSIF Equity Ex-Top 100 Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.13,"irr_high":0.15,"aum":460.113047855408,"r1m":0.064063,"r3m":0.008346,"r6m":null,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.12597,"expense":null,"inception":"2026-06-24","fund_mgr":null,"exit_load":"0.50% on or before 3M, Nil after 3M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"360 One","sif_raw":"DynaSIF Equity Ex-Top 100 Long-Short Fund-Reg(G)"},{"name":"360 One DynaSIF Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":433.173273704753,"r1m":0.07135,"r3m":-0.004374,"r6m":0.035068999999999996,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.06519,"expense":null,"inception":"2026-02-25","fund_mgr":null,"exit_load":"0.50% on or before 3M, Nil after 3M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"360 One","sif_raw":"DynaSIF Equity Long-Short Fund-Reg(G)"},{"name":"Kotak Infinity Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":4651.1512,"r1m":0.025567000000000003,"r3m":0.030139,"r6m":null,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.063,"expense":null,"inception":"2026-07-06","fund_mgr":null,"exit_load":"NIL","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Kotak","sif_raw":"Infinity Hybrid Long-Short Fund-Reg(G)"},{"name":"ICICI iSIF Active Asset Allocator Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":1356.099543833,"r1m":0.030228,"r3m":0.0037830000000000003,"r6m":null,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.048029999999999996,"expense":null,"inception":"2026-06-05","fund_mgr":null,"exit_load":"1% on or before 1M, NIL after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"ICICI","sif_raw":"iSIF Active Asset Allocator Long-Short Fund-Reg(G)"},{"name":"ICICI iSIF Equity Ex-Top 100 Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.13,"irr_high":0.15,"aum":2878.622653522,"r1m":0.061602,"r3m":-0.006724,"r6m":0.044444,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.034,"expense":null,"inception":"2026-02-04","fund_mgr":null,"exit_load":"1% on or before 1M, NIL after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"ICICI","sif_raw":"iSIF Equity Ex-Top 100 Long-Short Fund-Reg(G)"},{"name":"ICICI iSIF Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":1084.228128647,"r1m":0.069133,"r3m":0.01012,"r6m":null,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.098,"expense":null,"inception":"2026-06-05","fund_mgr":null,"exit_load":"1% on or before 1M, NIL after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"ICICI","sif_raw":"iSIF Equity Long-Short Fund-Reg(G)"},{"name":"ICICI iSIF Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":2010.094202547,"r1m":0.08309799999999999,"r3m":0.030796999999999998,"r6m":0.11165699999999999,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.09785,"expense":null,"inception":"2026-02-04","fund_mgr":null,"exit_load":"1% on or before 1M, NIL after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"ICICI","sif_raw":"iSIF Hybrid Long-Short Fund-Reg(G)"},{"name":"SBI Magnum Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":4048.3652,"r1m":0.032368,"r3m":0.00052,"r6m":0.032418999999999996,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.05204797197588995,"expense":null,"inception":"2025-10-23","fund_mgr":null,"exit_load":"0.50% on or before 15D, 0.25% after 15D but on on or before 30D, Nil after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"SBI","sif_raw":"Magnum Hybrid Long Short Fund-Reg(G)","si_abs":false},{"name":"Mirae Asset Platinum Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":420.7803,"r1m":0.030297,"r3m":0.013828,"r6m":null,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.0338,"expense":null,"inception":"2026-06-10","fund_mgr":null,"exit_load":"1% on or before 30D, Nil after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Mirae Asset","sif_raw":"Platinum Hybrid Long-Short Fund-Reg(G)"},{"name":"Quants Qsif Active Asset Allocator Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":1295.6223,"r1m":0.028574000000000002,"r3m":0.124738,"r6m":0.25832499999999997,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.29157,"expense":null,"inception":"2026-04-21","fund_mgr":null,"exit_load":"3% on or before 30D, NIL after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Quants","sif_raw":"Qsif Active Asset Allocator Long-Short Fund-Reg(G)"},{"name":"Quants Qsif Equity Ex-Top 100 Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.13,"irr_high":0.15,"aum":1425.4075,"r1m":0.050587999999999994,"r3m":0.002432,"r6m":0.150488,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.14236689631242894,"expense":null,"inception":"2025-11-12","fund_mgr":null,"exit_load":"3% on or before 30D, NIL after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Quants","sif_raw":"Qsif Equity Ex-Top 100 Long-Short Fund-Reg(G)","si_abs":false},{"name":"Quants Qsif Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":1224.4762,"r1m":0.047751999999999996,"r3m":0.013455,"r6m":0.098792,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.11026513327467491,"expense":null,"inception":"2025-10-07","fund_mgr":null,"exit_load":"3% on or before 30D, NIL after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Quants","sif_raw":"Qsif Equity Long-Short Fund-Reg(G)","si_abs":false},{"name":"Quants Qsif Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":1021.2631,"r1m":0.03526,"r3m":0.16961700000000002,"r6m":0.24431,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.24878098789835312,"expense":null,"inception":"2025-10-15","fund_mgr":null,"exit_load":"3% on or before 30D, NIL after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Quants","sif_raw":"Qsif Hybrid Long-Short Fund-Reg(G)","si_abs":false},{"name":"Quants Qsif Sector Rotation Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.1,"irr_high":0.12,"aum":125.2697,"r1m":0.028491,"r3m":0.036718,"r6m":0.053091,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.06022,"expense":null,"inception":"2026-05-15","fund_mgr":null,"exit_load":"3% on or before 30D, NIL after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Quants","sif_raw":"Qsif Sector Rotation Long-Short Fund-Reg(G)"},{"name":"HSBC RedHex Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":2079.8527,"r1m":0.010775999999999999,"r3m":0.013885000000000002,"r6m":null,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.03177,"expense":null,"inception":"2026-06-19","fund_mgr":null,"exit_load":"2% on or before 1Y, NIL after 1Y","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"HSBC","sif_raw":"RedHex Hybrid Long-Short Fund-Reg(G)"},{"name":"Franklin Sapphire Equity Long-Short SIF","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":235.683899928,"r1m":0.099742,"r3m":0.028069999999999998,"r6m":0.053414,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.043182,"expense":null,"inception":"2026-04-29","fund_mgr":null,"exit_load":"1% on or before 1Y, Nil after 1Y","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Franklin","sif_raw":"Sapphire Equity Long-Short SIF-Reg(G)"},{"name":"Tata Titanium Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":343.8910364551,"r1m":0.09674300000000001,"r3m":0.03207,"r6m":0.094552,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.0958,"expense":null,"inception":"2026-05-14","fund_mgr":null,"exit_load":"1% on or before 1M, Nil after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Tata","sif_raw":"Titanium Equity Long-Short Fund-Reg(G)"},{"name":"Tata Titanium Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":540.5723,"r1m":0.080501,"r3m":0.043771000000000004,"r6m":0.076006,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.06545,"expense":null,"inception":"2025-12-11","fund_mgr":null,"exit_load":"1% on or before 1M, NIL after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Tata","sif_raw":"Titanium Hybrid Long-Short Fund-Reg(G)"},{"name":"The Wealth Company WSIF Equity Ex-Top 100 Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.13,"irr_high":0.15,"aum":89.803386406,"r1m":0.107187,"r3m":0.007756,"r6m":0.09346700000000001,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.08625,"expense":null,"inception":"2026-05-06","fund_mgr":null,"exit_load":"NIL","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"The Wealth Company","sif_raw":"WSIF Equity Ex-Top 100 Long-Short Fund-Reg(G)"},{"name":"The Wealth Company WSIF Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":50.251734822,"r1m":0.11074400000000001,"r3m":0.030826,"r6m":0.104237,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.09315,"expense":null,"inception":"2026-05-06","fund_mgr":null,"exit_load":"NIL","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"The Wealth Company","sif_raw":"WSIF Equity Long-Short Fund-Reg(G)"},{"name":"Prism Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"sif_amc":null,"sif_raw":"Prism Hybrid Long-Short Fund-Reg(G)","aum":731.113854844,"r1m":0.01076,"si":0.03144,"inception":"2026-07-17","exit_load":"NIL","r3m":0.014877},{"name":"SBI Magnum Equity Ex-Top 100 Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.14,"irr_high":0.16,"sif_amc":"SBI","sif_raw":"Magnum Equity Ex-Top 100 Long-Short Fund-Reg(G)","aum":1868.5863,"r1m":0.069497,"si":0.0006,"inception":"2026-08-27","exit_load":"1% on or before 3M, NIL after 3M","r3m":0.0006},{"name":"Tata Titanium Active Asset Allocator Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":null,"r1m":0.013559000000000002,"r3m":null,"r6m":null,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.01883,"expense":null,"inception":"2026-10-12","fund_mgr":null,"exit_load":"1% on or before 1M, NIL after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Tata","sif_raw":"Titanium Active Asset Allocator Long-Short Fund-Reg(G)"}];
    var SIF_DIRECT = {"Edelweiss Altiva Equity Ex-Top 100 Long-Short Fund":{"r1m":0.095976,"r3m":-0.030746000000000002,"r6m":null,"si":0.09043,"si_abs":true},"Edelweiss Altiva Hybrid Long-Short Fund":{"r1m":0.019608,"r3m":0.0034200000000000003,"r6m":0.04826,"si":0.10546858396176684,"si_abs":false},"Aditya Birla Apex Hybrid Long-Short Fund":{"r1m":0.026174,"r3m":0.028522,"r6m":0.097854,"si":0.10993,"si_abs":true},"Union Arthaya Equity Long-Short Fund":{"r1m":0.11094699999999999,"r3m":0.073488,"r6m":0.082782,"si":0.08184,"si_abs":true},"Bandhan Arudha Equity Long-Short Fund":{"r1m":0.068405,"r3m":0.01862,"r6m":0.069465,"si":0.07769999999999999,"si_abs":true},"Bandhan Arudha Hybrid Long-Short Fund":{"r1m":0.007185,"r3m":0.012421999999999999,"r6m":0.035964,"si":0.051399999999999994,"si_abs":true},"ITI Diviniti Equity Long-Short Fund":{"r1m":0.10491,"r3m":0.008095,"r6m":0.038405999999999996,"si":-0.047027,"si_abs":true},"360 One DynaSIF Active Asset Allocator Long-Short Fund":{"r1m":0.01011,"r3m":-0.009825,"r6m":0.029245,"si":0.04808,"si_abs":true},"360 One DynaSIF Equity Ex-Top 100 Long-Short Fund":{"r1m":0.065705,"r3m":0.013233,"r6m":null,"si":0.13553,"si_abs":true},"360 One DynaSIF Equity Long-Short Fund":{"r1m":0.072717,"r3m":-0.000501,"r6m":0.042988,"si":0.07748000000000001,"si_abs":true},"Kotak Infinity Hybrid Long-Short Fund":{"r1m":0.026531,"r3m":0.033185,"r6m":null,"si":0.0679,"si_abs":true},"ICICI iSIF Active Asset Allocator Long-Short Fund":{"r1m":0.03129,"r3m":0.007208,"r6m":null,"si":0.05503,"si_abs":true},"ICICI iSIF Equity Ex-Top 100 Long-Short Fund":{"r1m":0.061992000000000005,"r3m":-0.0038129999999999995,"r6m":0.050251000000000004,"si":0.045,"si_abs":true},"ICICI iSIF Equity Long-Short Fund":{"r1m":0.070668,"r3m":0.013749,"r6m":null,"si":0.106,"si_abs":true},"ICICI iSIF Hybrid Long-Short Fund":{"r1m":0.0843,"r3m":0.034296,"r6m":0.119297,"si":0.11041000000000001,"si_abs":true},"SBI Magnum Hybrid Long-Short Fund":{"r1m":0.032902999999999995,"r3m":0.002097,"r6m":0.035672999999999996,"si":0.05938793624318883,"si_abs":false},"Mirae Asset Platinum Hybrid Long-Short Fund":{"r1m":0.031526,"r3m":0.017405,"r6m":null,"si":0.0405,"si_abs":true},"Quants Qsif Active Asset Allocator Long-Short Fund":{"r1m":0.029764,"r3m":0.128754,"r6m":0.26762,"si":0.30362,"si_abs":true},"Quants Qsif Equity Ex-Top 100 Long-Short Fund":{"r1m":0.051805000000000004,"r3m":0.0059050000000000005,"r6m":0.157916,"si":0.1583901550896869,"si_abs":false},"Quants Qsif Equity Long-Short Fund":{"r1m":0.048971,"r3m":0.016996999999999998,"r6m":0.106616,"si":0.12639919881678963,"si_abs":false},"Quants Qsif Hybrid Long-Short Fund":{"r1m":0.036575,"r3m":0.174041,"r6m":0.253382,"si":0.2677697680996409,"si_abs":false},"Quants Qsif Sector Rotation Long-Short Fund":{"r1m":0.02995,"r3m":0.040957,"r6m":0.061592,"si":0.06949,"si_abs":true},"HSBC RedHex Hybrid Long-Short Fund":{"r1m":0.011308,"r3m":0.015545999999999999,"r6m":null,"si":0.03473,"si_abs":true},"Franklin Sapphire Equity Long-Short SIF":{"r1m":0.101301,"r3m":0.032553,"r6m":0.062592,"si":0.053775,"si_abs":true},"Tata Titanium Equity Long-Short Fund":{"r1m":0.098488,"r3m":0.037082000000000004,"r6m":0.10498900000000001,"si":0.10721,"si_abs":true},"Tata Titanium Hybrid Long-Short Fund":{"r1m":0.082154,"r3m":0.048620000000000003,"r6m":0.08592599999999999,"si":0.08421,"si_abs":true},"The Wealth Company WSIF Equity Ex-Top 100 Long-Short Fund":{"r1m":0.10908200000000001,"r3m":0.012997000000000002,"r6m":0.107176,"si":0.10132999999999999,"si_abs":true},"The Wealth Company WSIF Equity Long-Short Fund":{"r1m":0.112648,"r3m":0.036193,"r6m":0.11569000000000002,"si":0.10595,"si_abs":true},"Prism Hybrid Long-Short Fund":{"r1m":0.011758999999999999,"r3m":0.017903,"r6m":null,"si":0.03593,"si_abs":true},"SBI Magnum Equity Ex-Top 100 Long-Short Fund":{"r1m":0.070577,"r3m":0.00388,"r6m":null,"si":0.00388,"si_abs":true},"Tata Titanium Active Asset Allocator Long-Short Fund":{"r1m":0.014694,"r3m":null,"r6m":null,"si":0.020649999999999998,"si_abs":true}};

    // Normalised-name key -> strip plan/suffix noise so "iSIF Equity ...-Reg(G)"
    // (base-data MF row) and the Excel scheme name collapse to the same key.
    function _normSif(s){ return String(s==null?'':s).toLowerCase()
      .replace(/-\s*reg\s*\(g\)|-\s*reg\s*\(d\)/g,' ')
      .replace(/\(g\)|\(d\)|\(idcw\)/g,' ')
      .replace(/\breg\b|\bregular\b|\bgrowth\b|\bidcw\b|\bplan\b|\boption\b|\bfund\b|\bsif\b/g,' ')
      .replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim(); }

    if (window.MASTER && Array.isArray(window.MASTER)) {
      // Build the removal key-set from the SIF rows' scheme names (raw + display).
      var _sifKeys = {};
      SIF.forEach(function (r) { [r.sif_raw, r.name].forEach(function (k) { var n = _normSif(k); if (n) _sifKeys[n] = 1; }); });

      var before = window.MASTER.length, dupNames = [];
      window.MASTER = window.MASTER.filter(function (f) {
        if (!f) return false;
        // Drops the legacy "SIF" rows still in the embedded block AND anything already carrying
        // the split classes, so re-applying never doubles the bucket.
        if (f.product_class === 'SIF' || f.product_class === 'Equity SIF' || f.product_class === 'Hybrid SIF') return false;
        if (_sifKeys[_normSif(f.name)]) { dupNames.push(f.name); return false; } // drop SIF funds mis-filed as MF rows
        return true;
      });
      var removed = before - window.MASTER.length;
      window.MASTER = window.MASTER.concat(SIF);
      window.__SIF_REFRESH_APPLIED = { removed: removed, dupRemoved: dupNames.length, dupNames: dupNames, added: SIF.length, total: window.MASTER.length };
    }

    // ---- Direct plans (D130): copy SIF_DIRECT into window.DIRECT_PERF, after the rows, in a try of its own ----
    // Only keys that are SIF row names; each entry is cloned, so the page never edits this file's store. Assigning
    // again on a second run gives the same result.
    try {
      var _rowName = {}, _dp = window.DIRECT_PERF || {}, _copied = 0, _refused = [];
      SIF.forEach(function (r) { _rowName[r.name] = 1; });
      Object.keys(SIF_DIRECT).forEach(function (k) {
        if (!Object.prototype.hasOwnProperty.call(_rowName, k)) { _refused.push(k); return; }
        _dp[k] = Object.assign({}, SIF_DIRECT[k]); _copied++;
      });
      window.DIRECT_PERF = _dp;
      window.__SIF_DIRECT_APPLIED = { keys: Object.keys(SIF_DIRECT).length, copied: _copied, refused: _refused };
    } catch (e) {
      console.error('SIF Direct copy failed:', e);
    }

    // ---- Taxonomy / display metadata for the SIF tab (only set if missing) ----
    // Assigned unconditionally, not behind a !sif guard: this file SHIPS the SIF performance,
    // so it owns the date that describes it (index.html's embedded placeholder is truthy and
    // would otherwise win). An upload still wins — REFRESH.parseSif runs long after this does.
    if (window.DATA_DATES) window.DATA_DATES.sif = "30th November 2026";  // baked from SIF NOV 30 Reg Reg.xlsx
    if (window.DATA_DATES) window.DATA_DATES.sifDirect = "30th November 2026";  // baked from SIF Direct 30 Nov 2026.xlsx
    if (window.RATIONALE && !window.RATIONALE["Hybrid SIF"]) window.RATIONALE["Hybrid SIF"] =
      "Specialised Investment Funds — SEBI's new category (Rs 10 lakh minimum) permitting long-short strategies with up to 25% unhedged shorts inside a mutual-fund-like wrapper. Gives the investor access to long-short alpha previously restricted to AIFs. How often units can be redeemed depends on the scheme.";
    if (window.BENCHMARKS && !window.BENCHMARKS["Hybrid SIF"]) window.BENCHMARKS["Hybrid SIF"] = ["NIFTY 50 - TRI"];
    if (window.LIQUIDITY_MAP && !window.LIQUIDITY_MAP["SIF"]) window.LIQUIDITY_MAP["SIF"] = ["Close Ended", "SIF lock-in"];

    // ======================================================================
    //  REFRESH.parseSif — merge an uploaded SIF Monitor into the SIF rows by
    //  (normalised) scheme name; stamp DATA_DATES.sif.
    //
    //  Mirrors REFRESH.parseMfMonitor deliberately, so the two upload cards
    //  behave the same way:
    //    - as-on date precedence: the picker -> the FILE NAME -> the in-file
    //      Inception/as-on header. Leaving the picker blank is the normal case.
    //    - a scheme in the monitor but not yet in MASTER is APPENDED, filed
    //      from the file's own "Asset Type" column (Equity SIF / Hybrid SIF).
    //      Nothing is guessed: no AMC prefix and no IRR band is invented, so a
    //      new scheme reads under its workbook name until the desk pins one.
    //    - non-null merge: a blank cell never overwrites a stored value (for `si`: nor its si_abs flag).
    //  opts.asOn = the "as on" date typed in the upload card (string or Date).
    //  opts.navDate = the file's NAV date, YYYY-MM-DD (merge_sif_monitor.js): the date of the yearly since-inception
    //  rates. An upload takes the as-on date it stamps. Without any date every since-inception figure stays absolute.
    // ======================================================================
    window.REFRESH = window.REFRESH || {};
    window.REFRESH.parseSif = async function (file, opts) {
      try {
        opts = opts || {};
        if (typeof XLSX === 'undefined') throw new Error('Excel library (XLSX) not loaded');
        var buf = await file.arrayBuffer();
        var wb = XLSX.read(buf, { type: 'array', cellDates: true });

        function cv(sheet, r, c) { var a = XLSX.utils.encode_cell({ r: r, c: c }); var cell = sheet[a]; return cell ? cell.v : null; }
        // The SIF Monitor, like the MF Monitor, always writes returns in percent: 0.60 is 0.60%,
        // not 60%. Always divide by 100 — the old "under 1 must already be a decimal" guess put
        // every return between -1% and +1% on the page 100x too large (iSIF Ex-Top 100: SI 0.90%
        // shown as 90.00%, 3M 0.598% as 59.82%).
        // Returns only. A Date cell reads as epoch milliseconds through Number(), and an absurd
        // magnitude means the column was mis-identified — reject rather than store 1760898590000%.
        function pctToDec(v) {
          if (v == null || v === '') return null;
          if (v instanceof Date) return null;
          var n = Number(v); if (!isFinite(n)) return null;
          var d = n / 100;
          return Math.abs(d) > 10 ? null : d;   // beyond 1000% is a mis-mapped column, not a return
        }
        function norm(s) { return _normSif(s); }
        function fmtAsOnLite(d) { var M = ['January','February','March','April','May','June','July','August','September','October','November','December']; var day = d.getDate(), j = day % 10, k = day % 100; var s = (j === 1 && k !== 11) ? 'st' : (j === 2 && k !== 12) ? 'nd' : (j === 3 && k !== 13) ? 'rd' : 'th'; return day + s + ' ' + M[d.getMonth()] + ' ' + d.getFullYear(); }
        function parseDateLite(x) { if (x == null || typeof x === 'number') return null; if (x instanceof Date) return isNaN(x) ? null : x; var d = new Date(x); if (!isNaN(d)) return d; var m = String(x).match(/(\d{1,2})(?:st|nd|rd|th)?[\s_.-]+([A-Za-z]{3,9})[\s_.-]+(\d{4})/); if (m) { var MON = { jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11 }; var mo = MON[m[2].slice(0,3).toLowerCase()]; if (mo != null) { var dd = new Date(+m[3], mo, +m[1]); if (!isNaN(dd)) return dd; } } return null; }

        // A parsed date -> 'YYYY-MM-DD' by local calendar day. A SheetJS date cell arrives a few seconds
        // before local midnight of the PREVIOUS day east of UTC, so toISOString() read one day early
        // in IST. Same rule as tools/lib/dates.js isoDay and the page's parseMfMonitor (KNOWN_ISSUES A6).
        function isoDayLite(d) { var t = new Date(d.getTime() + 12 * 3600 * 1000); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); }

        // A launch date is a date cell or a text that names one full day (2025-10-20, 20-Oct-2025). Anything else (blank, ".",
        // a number, 05/10/2025) is no date, and the stored one stays: new Date(null) would be 1970.
        // (A date cell by its type name: merge_sif_monitor.js runs this in a sandbox, where instanceof Date is false for it.)
        function launchDay(v) {
          if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v) ? null : isoDayLite(v);
          if (typeof v !== 'string') return null;
          var s = v.trim();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(s) && !/^\d{1,2}(?:st|nd|rd|th)?[\s_.-]+[A-Za-z]{3,9}[\s_.-]+\d{4}$/.test(s)) return null;
          var d = /^\d{4}-/.test(s) ? new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) : parseDateLite(s);
          return d && !isNaN(d) ? isoDayLite(d) : null;
        }
        // Writes the since-inception figure and its flag together (D123). abs = the monitor's own absolute figure, navIso = the
        // NAV date or null. From the first anniversary of the launch: yearly rate over calendar days / 365, si_abs false. Same
        // one-year rule as tools/lib/fund_life.js isYoung and same formula as tools/lib/si_basis.js (absolute_si.test.js).
        var ISO = /^\d{4}-\d{2}-\d{2}$/;
        function settleSi(rec, abs, navIso) {
          rec.si = abs; delete rec.si_abs;
          if (!ISO.test(navIso || '') || !ISO.test(rec.inception || '') || !(abs > -1)) return false;
          var n = navIso.split('-').map(Number), i = rec.inception.split('-').map(Number);
          var last = new Date(Date.UTC(n[0] - 1, n[1], 0)).getUTCDate(), p2 = function (x) { return String(x).padStart(2, '0'); };
          if (rec.inception > (n[0] - 1) + '-' + p2(n[1]) + '-' + p2(Math.min(n[2], last))) return false;   // under one year
          var days = (Date.UTC(n[0], n[1] - 1, n[2]) - Date.UTC(i[0], i[1] - 1, i[2])) / 86400000;
          rec.si = Math.pow(1 + abs, 365 / days) - 1; rec.si_abs = false;
          return true;
        }

        var sifRecs = (window.MASTER || []).filter(function (f) { return /SIF$/.test(f.product_class || ''); });
        if (!sifRecs.length) throw new Error('No SIF rows in dataset to update');
        var index = {};
        sifRecs.forEach(function (f) {
          var keys = [f.sif_raw, f.name, (f.sif_amc ? f.name.slice(String(f.sif_amc).length) : '')];
          keys.forEach(function (k) { var nk = norm(k); if (nk && !index[nk]) index[nk] = f; });
        });
        function matchRec(nm) {
          var nk = norm(nm); if (!nk) return null;
          if (index[nk]) return index[nk];
          var hits = sifRecs.filter(function (f) {
            var a = norm(f.sif_raw), b = norm(f.name);
            return (a && (a.indexOf(nk) >= 0 || nk.indexOf(a) >= 0)) || (b && (b.indexOf(nk) >= 0 || nk.indexOf(b) >= 0));
          });
          return hits.length === 1 ? hits[0] : null;
        }
        // Columns the SIF Monitor carries beside the returns. Kept out of colKind(), which is
        // returns-only — "Inception Date" reaching 'si' through /incept/ would store a date as
        // a percentage.
        function metaKind(h) {
          var t = String(h == null ? '' : h).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
          if (!t) return null;
          if (/^inception date$/.test(t)) return 'inception';
          if (/^remark$|^exit load$/.test(t)) return 'exit_load';
          if (/^asset type$/.test(t)) return 'assetType';
          return null;
        }
        function colKind(h) {
          var t = String(h == null ? '' : h).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
          if (!t) return null;
          // "Inception Date" must not reach 'si' through /incept/ — a date column is never a
          // return and never an AUM.
          if (/\bdate\b/.test(t)) return null;
          if (/\baum\b/.test(t)) return 'aum';
          if (/since inception|incept|^si$/.test(t)) return 'si';
          if (/\b10\s*y/.test(t)) return 'r10y';
          if (/\b1\s*y/.test(t)) return 'r1y';
          if (/\b2\s*y/.test(t)) return 'r2y';
          if (/\b3\s*y/.test(t)) return 'r3y';
          if (/\b5\s*y/.test(t)) return 'r5y';
          if (/\b1\s*m/.test(t)) return 'r1m';
          if (/\b3\s*m/.test(t)) return 'r3m';
          if (/\b6\s*m/.test(t)) return 'r6m';
          return null;
        }

        var matched = 0, updatedFields = 0, missed = [], added = [];
        var freshSi = [];      // [record, absolute figure]: written after the rows, once the date is known
        var fileDate = null;   // an as-on date found inside the workbook
        // Two passes: every sheet is checked first, then the rows are written. A refused file leaves the page as it was (C127).
        var plans = [];
        wb.SheetNames.forEach(function (sn) {
          var sheet = wb.Sheets[sn]; if (!sheet || !sheet['!ref']) return;
          var range = XLSX.utils.decode_range(sheet['!ref']);
          var HR = -1, nameCol = -1;
          for (var rr = range.s.r; rr <= Math.min(range.s.r + 30, range.e.r) && HR < 0; rr++) {
            for (var cc = range.s.c; cc <= range.e.c; cc++) {
              var t = String(cv(sheet, rr, cc) || '').toLowerCase().trim();
              // A banner row above the header often reads "As on 31-Aug-2026".
              if (/^as on\b/.test(t)) { var bd = parseDateLite(String(cv(sheet, rr, cc)).replace(/^as on\s*/i, '')); if (bd && (!fileDate || bd > fileDate)) fileDate = bd; }
              if (t === 'scheme name' || t === 'fund name' || t === 'scheme' || t === 'name' || t === 'fund' || /scheme name|fund name/.test(t)) { HR = rr; nameCol = cc; break; }
            }
          }
          if (HR < 0) return;
          var colMap = {}, used = {}, metaMap = {};
          for (var c = range.s.c; c <= range.e.c; c++) {
            if (c === nameCol) continue;
            var hv = cv(sheet, HR, c);
            var mk = metaKind(hv);
            if (mk && !metaMap[mk]) { metaMap[mk] = c; continue; }   // meta cols never enter colMap
            var k = colKind(hv);
            if (k && !used[k]) { colMap[c] = k; used[k] = 1; }
          }
          // The figures must be absolute. A group heading "CAGR" above SINCE INCEPTION means another kind of file: take nothing.
          Object.keys(colMap).forEach(function (ci) {
            if (colMap[ci] !== 'si') return;
            for (var gr = HR - 1; gr >= range.s.r; gr--) for (var gc = parseInt(ci, 10); gc >= range.s.c; gc--) {
              var gm = /^\s*(cagr|absolute|annuali)/i.exec(String(cv(sheet, gr, gc) || ''));
              if (!gm) continue;
              if (!/absolute/i.test(gm[1])) throw new Error('This file gives SINCE INCEPTION as a yearly rate (heading "' + String(cv(sheet, gr, gc)).trim() + '"). The SIF Monitor gives absolute figures; nothing was changed.');
              return;
            }
          });
          // The page holds the Regular plans. "(G)-Direct Plan" or "-Dir(G)" in a scheme name means the wrong file (C128).
          for (var dr = HR + 1; dr <= range.e.r; dr++) {
            var dn = String(cv(sheet, dr, nameCol) == null ? '' : cv(sheet, dr, nameCol)).trim();
            if (dn.length <= 120 && /\bdir(ect)?\b/i.test(dn)) throw new Error('This file holds Direct plans ("' + dn + '"). The page needs the SIF Monitor of the Regular plans; nothing was changed.');
          }
          plans.push({ sheet: sheet, range: range, HR: HR, nameCol: nameCol, colMap: colMap, metaMap: metaMap });
        });
        plans.forEach(function (p) {
          var sheet = p.sheet, range = p.range, HR = p.HR, nameCol = p.nameCol, colMap = p.colMap, metaMap = p.metaMap;
          for (var r = HR + 1; r <= range.e.r; r++) {
            var nm = cv(sheet, r, nameCol);
            if (nm == null || String(nm).trim() === '') continue;
            var low = String(nm).toLowerCase();
            if (/benchmark|average|^total|nifty|^index\b/.test(low)) continue;
            // Accord's disclaimer paragraph sits in the name column below the data. A scheme
            // name is short and a footnote is not \u2014 this also drops any other stray prose.
            if (String(nm).trim().length > 120) continue;
            var rec = matchRec(nm);
            if (!rec) {
              // New scheme: file it from the workbook's own "Asset Type" rather than guessing.
              // Needs a numeric AUM, the same bar parseMfMonitor sets for a fund row.
              var aumCol = null;
              Object.keys(colMap).forEach(function (ci) { if (colMap[ci] === 'aum') aumCol = parseInt(ci, 10); });
              var aumRaw = aumCol == null ? null : cv(sheet, r, aumCol);
              var at = metaMap.assetType == null ? null : String(cv(sheet, r, metaMap.assetType) || '').trim();
              if (aumRaw == null || aumRaw === '' || isNaN(Number(aumRaw)) || !(at === 'Equity' || at === 'Hybrid')) {
                missed.push(String(nm).trim());
                continue;
              }
              rec = {
                name: String(nm).trim().replace(/-\s*Reg\s*\(G\)\s*$/i, '').replace(/\(G\)\s*$/i, '').trim(),
                asset_class: at, product_class: at + ' SIF', sub_category: at + ' SIF',
                irr_low: null, irr_high: null, sif_amc: null, sif_raw: String(nm).trim()
              };
              window.MASTER.push(rec);
              sifRecs.push(rec);
              [rec.sif_raw, rec.name].forEach(function (k) { var nk = norm(k); if (nk && !index[nk]) index[nk] = rec; });
              added.push(rec.name);
            }
            var got = false;
            Object.keys(colMap).forEach(function (ci) {
              var field = colMap[ci], raw = cv(sheet, r, parseInt(ci, 10));
              var val = field === 'aum'
                ? ((raw == null || raw instanceof Date || !isFinite(Number(raw))) ? null : Number(raw))
                : pctToDec(raw);
              if (val != null && !(typeof val === 'number' && isNaN(val))) { if (field === 'si') freshSi.push([rec, val]); else rec[field] = val; got = true; updatedFields++; }
            });
            if (metaMap.inception != null) {
              var id = launchDay(cv(sheet, r, metaMap.inception));
              if (id) { rec.inception = id; got = true; updatedFields++; }
            }
            if (metaMap.exit_load != null) {
              var ev = cv(sheet, r, metaMap.exit_load);
              // "." / "NA" are placeholders for missing, not an exit load of nothing.
              if (ev != null && String(ev).trim() !== '' && !/^(\.|na|n\/a)$/i.test(String(ev).trim())) { rec.exit_load = String(ev).trim(); got = true; updatedFields++; }
            }
            if (got) matched++;
          }
        });

        if (matched === 0) return { ok: false, error: 'No SIF schemes matched the file. Ensure it has a "Scheme Name" column and return columns (1M/3M/6M/SI). Unmatched sample: ' + missed.slice(0, 4).join(' | ') };

        // As-on precedence, same as the MF Monitor: the picker (explicit intent) beats the file
        // name, which beats whatever the workbook says about itself.
        var d = parseDateLite(opts.asOn);
        var asOnStr = d ? fmtAsOnLite(d) : (typeof opts.asOn === 'string' && opts.asOn.trim() ? opts.asOn.trim() : null);
        if (!asOnStr) {
          // The whole file name is never a parseable date, so pull the date out of it first:
          // "SIF Monitor_31st August 2026.xlsx" or "...2026-08-31.xlsx".
          var stem = String((file && file.name) || '').replace(/\.[a-z]+$/i, '');
          var dm = stem.match(/(\d{1,2})(?:st|nd|rd|th)?[\s_.-]+([A-Za-z]{3,9})[\s_.-]+(\d{4})/)
                || stem.match(/(\d{4})-(\d{2})-(\d{2})/);
          var fd = dm ? parseDateLite(dm[0]) : null;
          d = fd || fileDate;
          if (d) asOnStr = fmtAsOnLite(d);
        }
        var navIso = opts.navDate || (d ? isoDayLite(d) : null);
        var yearly = freshSi.filter(function (x) { return settleSi(x[0], x[1], navIso); }).length;
        if (asOnStr && window.DATA_DATES) window.DATA_DATES.sif = asOnStr;

        return { ok: true, freshSi: freshSi.map(function (x) { return { name: x[0].name, abs: x[1] }; }), message: 'SIF Monitor loaded \u2014 ' + matched + ' scheme(s), ' + updatedFields + ' value(s)'
          + (added.length ? (' (+' + added.length + ' new: ' + added.slice(0, 3).join(', ') + ')') : '')
          + (asOnStr ? ' \u00b7 as on ' + asOnStr : '')
          + (yearly ? ' \u00b7 since inception as a yearly rate for ' + yearly + ' scheme(s) one year old or more' : '')
          + (navIso ? '' : ' \u00b7 no date given: every since-inception figure stays absolute (#)')
          + (missed.length ? (' \u00b7 ' + missed.length + ' unmatched') : '') };
      } catch (err) {
        console.error('parseSif error', err);
        return { ok: false, error: err && err.message ? err.message : String(err) };
      }
    };
  } catch (e) {
    console.error('SIF refresh override failed:', e);
  }
})();
