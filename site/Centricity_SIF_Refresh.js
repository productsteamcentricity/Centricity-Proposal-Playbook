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
    var SIF = [{"name":"Edelweiss Altiva Equity Ex-Top 100 Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.13,"irr_high":0.15,"aum":1802.1693,"r1m":0.016197,"r3m":0.012310000000000001,"r6m":0.049588,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.08223000000000001,"expense":null,"inception":"2026-06-08","fund_mgr":null,"exit_load":"0.50% on or before 90D, Nil after 90D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Edelweiss","sif_raw":"Altiva Equity Ex-Top 100 Long-Short Fund-Reg(G)"},{"name":"Edelweiss Altiva Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":13122.4396,"r1m":0.005311,"r3m":0.009049,"r6m":0.036631,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.09242311349735788,"expense":null,"inception":"2025-10-20","fund_mgr":null,"exit_load":"0.50% on or before 30D, NIL after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Edelweiss","sif_raw":"Altiva Hybrid Long-Short Fund-Reg(G)","si_abs":false},{"name":"Aditya Birla Apex Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":844.8857,"r1m":0.007463999999999999,"r3m":0.030404,"r6m":0.08015,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.10009,"expense":null,"inception":"2026-03-25","fund_mgr":null,"exit_load":"0.50% on or before 90D, Nil after 90D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Aditya Birla","sif_raw":"Apex Hybrid Long-Short Fund-Reg(G)"},{"name":"Union Arthaya Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":149.9211,"r1m":0.029646,"r3m":0.092161,"r6m":0.061829999999999996,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.06904,"expense":null,"inception":"2026-05-25","fund_mgr":null,"exit_load":"1% on or before 1Y, Nil after 1Y","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Union","sif_raw":"Arthaya Equity Long Short Fund-Reg(G)"},{"name":"Bandhan Arudha Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":156.581281093,"r1m":0.008729,"r3m":0.038995,"r6m":0.046873,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.06309999999999999,"expense":null,"inception":"2026-03-24","fund_mgr":null,"exit_load":"0.50% on or before 30D, Nil after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Bandhan","sif_raw":"Arudha Equity Long-Short Fund-Reg(G)"},{"name":"Bandhan Arudha Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":198.081991235,"r1m":0.003162,"r3m":0.00974,"r6m":0.023757999999999998,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.0471,"expense":null,"inception":"2026-01-28","fund_mgr":null,"exit_load":"NIL","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Bandhan","sif_raw":"Arudha Hybrid Long-Short Fund-Reg(G)"},{"name":"ITI Diviniti Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":239.1235,"r1m":0.019462999999999998,"r3m":0.047792,"r6m":0.010577000000000001,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":-0.06336132536809858,"expense":null,"inception":"2025-12-01","fund_mgr":null,"exit_load":"Nil upto 10% of units and 0.50% for remaining units on or before 6M, Nil after 6M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"ITI","sif_raw":"Diviniti Equity Long Short Fund-Reg(G)","si_abs":false},{"name":"360 One DynaSIF Active Asset Allocator Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":453.829454697866,"r1m":-0.002782,"r3m":-0.005281,"r6m":0.017498,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.0397,"expense":null,"inception":"2026-03-25","fund_mgr":null,"exit_load":"0.50% on or before 3M, Nil after 3M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"360 One","sif_raw":"DynaSIF Active Asset Allocator Long-Short Fund-Reg(G)"},{"name":"360 One DynaSIF Equity Ex-Top 100 Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.13,"irr_high":0.15,"aum":460.113047855408,"r1m":-0.018882,"r3m":0.016114,"r6m":null,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.12179999999999999,"expense":null,"inception":"2026-06-24","fund_mgr":null,"exit_load":"0.50% on or before 3M, Nil after 3M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"360 One","sif_raw":"DynaSIF Equity Ex-Top 100 Long-Short Fund-Reg(G)"},{"name":"360 One DynaSIF Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":433.173273704753,"r1m":-0.003386,"r3m":0.021671,"r6m":0.016541999999999998,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.05085,"expense":null,"inception":"2026-02-25","fund_mgr":null,"exit_load":"0.50% on or before 3M, Nil after 3M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"360 One","sif_raw":"DynaSIF Equity Long-Short Fund-Reg(G)"},{"name":"Kotak Infinity Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":4651.1512,"r1m":0.010839000000000001,"r3m":0.032132999999999995,"r6m":null,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.0632,"expense":null,"inception":"2026-07-06","fund_mgr":null,"exit_load":"NIL","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Kotak","sif_raw":"Infinity Hybrid Long-Short Fund-Reg(G)"},{"name":"ICICI iSIF Active Asset Allocator Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":1356.099543833,"r1m":0.009458,"r3m":0.023961,"r6m":0.047468,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.051269999999999996,"expense":null,"inception":"2026-06-05","fund_mgr":null,"exit_load":"1% on or before 1M, NIL after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"ICICI","sif_raw":"iSIF Active Asset Allocator Long-Short Fund-Reg(G)"},{"name":"ICICI iSIF Equity Ex-Top 100 Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.13,"irr_high":0.15,"aum":2878.622653522,"r1m":0.001951,"r3m":0.015826,"r6m":0.031124,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.027000000000000003,"expense":null,"inception":"2026-02-04","fund_mgr":null,"exit_load":"1% on or before 1M, NIL after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"ICICI","sif_raw":"iSIF Equity Ex-Top 100 Long-Short Fund-Reg(G)"},{"name":"ICICI iSIF Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":1084.228128647,"r1m":0.012003999999999999,"r3m":0.036897,"r6m":0.09163299999999999,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.096,"expense":null,"inception":"2026-06-05","fund_mgr":null,"exit_load":"1% on or before 1M, NIL after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"ICICI","sif_raw":"iSIF Equity Long-Short Fund-Reg(G)"},{"name":"ICICI iSIF Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":2010.094202547,"r1m":0.020173,"r3m":0.06605699999999999,"r6m":0.095589,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.10145,"expense":null,"inception":"2026-02-04","fund_mgr":null,"exit_load":"1% on or before 1M, NIL after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"ICICI","sif_raw":"iSIF Hybrid Long-Short Fund-Reg(G)"},{"name":"SBI Magnum Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":4048.3652,"r1m":0.014020999999999999,"r3m":0.020968,"r6m":0.028399999999999998,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.053046798933738426,"expense":null,"inception":"2025-10-23","fund_mgr":null,"exit_load":"0.50% on or before 15D, 0.25% after 15D but on on or before 30D, Nil after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"SBI","sif_raw":"Magnum Hybrid Long Short Fund-Reg(G)","si_abs":false},{"name":"Mirae Asset Platinum Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":420.7803,"r1m":0.009489,"r3m":0.023304000000000002,"r6m":0.026664,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.0319,"expense":null,"inception":"2026-06-10","fund_mgr":null,"exit_load":"1% on or before 30D, Nil after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Mirae Asset","sif_raw":"Platinum Hybrid Long-Short Fund-Reg(G)"},{"name":"Quants Qsif Active Asset Allocator Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":1295.6223,"r1m":-0.022449,"r3m":-0.040615,"r6m":0.24238800000000002,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.2772,"expense":null,"inception":"2026-04-21","fund_mgr":null,"exit_load":"3% on or before 30D, NIL after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Quants","sif_raw":"Qsif Active Asset Allocator Long-Short Fund-Reg(G)"},{"name":"Quants Qsif Equity Ex-Top 100 Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.13,"irr_high":0.15,"aum":1425.4075,"r1m":-0.032826,"r3m":0.004242,"r6m":0.129968,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.1265660238591515,"expense":null,"inception":"2025-11-12","fund_mgr":null,"exit_load":"3% on or before 30D, NIL after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Quants","sif_raw":"Qsif Equity Ex-Top 100 Long-Short Fund-Reg(G)","si_abs":false},{"name":"Quants Qsif Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":1224.4762,"r1m":-0.026404999999999998,"r3m":0.012771999999999999,"r6m":0.065873,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.08397091481147156,"expense":null,"inception":"2025-10-07","fund_mgr":null,"exit_load":"3% on or before 30D, NIL after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Quants","sif_raw":"Qsif Equity Long-Short Fund-Reg(G)","si_abs":false},{"name":"Quants Qsif Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":1021.2631,"r1m":-0.021787,"r3m":-0.036434,"r6m":0.224344,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.2270455651634078,"expense":null,"inception":"2025-10-15","fund_mgr":null,"exit_load":"3% on or before 30D, NIL after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Quants","sif_raw":"Qsif Hybrid Long-Short Fund-Reg(G)","si_abs":false},{"name":"Quants Qsif Sector Rotation Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.1,"irr_high":0.12,"aum":125.2697,"r1m":-0.021481,"r3m":0.019327,"r6m":0.040404999999999996,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.04954,"expense":null,"inception":"2026-05-15","fund_mgr":null,"exit_load":"3% on or before 30D, NIL after 30D","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Quants","sif_raw":"Qsif Sector Rotation Long-Short Fund-Reg(G)"},{"name":"HSBC RedHex Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":2079.8527,"r1m":0.0034000000000000002,"r3m":0.011465000000000001,"r6m":null,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.03304,"expense":null,"inception":"2026-06-19","fund_mgr":null,"exit_load":"2% on or before 1Y, NIL after 1Y","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"HSBC","sif_raw":"RedHex Hybrid Long-Short Fund-Reg(G)"},{"name":"Franklin Sapphire Equity Long-Short SIF","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":235.683899928,"r1m":0.013368999999999999,"r3m":0.06193800000000001,"r6m":0.033986,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.031559,"expense":null,"inception":"2026-04-29","fund_mgr":null,"exit_load":"1% on or before 1Y, Nil after 1Y","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Franklin","sif_raw":"Sapphire Equity Long-Short SIF-Reg(G)"},{"name":"Tata Titanium Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":343.8910364551,"r1m":0.007744999999999999,"r3m":0.052648,"r6m":0.064752,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.07869,"expense":null,"inception":"2026-05-14","fund_mgr":null,"exit_load":"1% on or before 1M, Nil after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Tata","sif_raw":"Titanium Equity Long-Short Fund-Reg(G)"},{"name":"Tata Titanium Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":540.5723,"r1m":0.009639,"r3m":0.061829,"r6m":0.056416,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.056236506611257564,"expense":null,"inception":"2025-12-11","fund_mgr":null,"exit_load":"1% on or before 1M, NIL after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Tata","sif_raw":"Titanium Hybrid Long-Short Fund-Reg(G)","si_abs":false},{"name":"The Wealth Company WSIF Equity Ex-Top 100 Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.13,"irr_high":0.15,"aum":89.803386406,"r1m":0.020907,"r3m":0.04646,"r6m":0.069188,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.09039,"expense":null,"inception":"2026-05-06","fund_mgr":null,"exit_load":"NIL","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"The Wealth Company","sif_raw":"WSIF Equity Ex-Top 100 Long-Short Fund-Reg(G)"},{"name":"The Wealth Company WSIF Equity Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.11,"irr_high":0.13,"aum":50.251734822,"r1m":0.019295,"r3m":0.070531,"r6m":0.07554,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.09191,"expense":null,"inception":"2026-05-06","fund_mgr":null,"exit_load":"NIL","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"The Wealth Company","sif_raw":"WSIF Equity Long-Short Fund-Reg(G)"},{"name":"Prism Hybrid Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"sif_amc":null,"sif_raw":"Prism Hybrid Long-Short Fund-Reg(G)","aum":731.113854844,"r1m":0.003246,"si":0.03229,"inception":"2026-07-17","exit_load":"NIL","r3m":0.013937999999999999},{"name":"SBI Magnum Equity Ex-Top 100 Long-Short Fund","asset_class":"Equity","product_class":"Equity SIF","sub_category":"Equity SIF","irr_low":0.14,"irr_high":0.16,"sif_amc":"SBI","sif_raw":"Magnum Equity Ex-Top 100 Long-Short Fund-Reg(G)","aum":1868.5863,"r1m":0.013014,"si":0.02045,"inception":"2026-08-27","exit_load":"1% on or before 3M, NIL after 3M","r3m":0.048357000000000004},{"name":"Tata Titanium Active Asset Allocator Long-Short Fund","asset_class":"Hybrid","product_class":"Hybrid SIF","sub_category":"Hybrid SIF","irr_low":0.09,"irr_high":0.11,"aum":null,"r1m":0.008538,"r3m":null,"r6m":null,"r1y":null,"r2y":null,"r3y":null,"r5y":null,"r10y":null,"si":0.01936,"expense":null,"inception":"2026-10-12","fund_mgr":null,"exit_load":"1% on or before 1M, NIL after 1M","mcap_large":null,"mcap_mid":null,"mcap_small":null,"mcap_other":null,"ytm":null,"avg_maturity":null,"mod_duration":null,"bond_issuer":null,"bond_rating":null,"sif_amc":"Tata","sif_raw":"Titanium Active Asset Allocator Long-Short Fund-Reg(G)"}];
    var SIF_DIRECT = {"Edelweiss Altiva Equity Ex-Top 100 Long-Short Fund":{"r1m":0.017469,"r3m":0.015991,"r6m":0.057615999999999994,"si":0.09090999999999999,"si_abs":true},"Edelweiss Altiva Hybrid Long-Short Fund":{"r1m":0.006004000000000001,"r3m":0.011029,"r6m":0.041037,"si":0.10260253043242962,"si_abs":false},"Aditya Birla Apex Hybrid Long-Short Fund":{"r1m":0.008509,"r3m":0.033434,"r6m":0.086534,"si":0.10933999999999999,"si_abs":true},"Union Arthaya Equity Long-Short Fund":{"r1m":0.030522,"r3m":0.094806,"r6m":0.068198,"si":0.07638,"si_abs":true},"Bandhan Arudha Equity Long-Short Fund":{"r1m":0.010147999999999999,"r3m":0.043082,"r6m":0.055059,"si":0.075,"si_abs":true},"Bandhan Arudha Hybrid Long-Short Fund":{"r1m":0.003532,"r3m":0.010864,"r6m":0.026056,"si":0.051399999999999994,"si_abs":true},"ITI Diviniti Equity Long-Short Fund":{"r1m":0.020771,"r3m":0.051618000000000004,"r6m":0.018009999999999998,"si":-0.04930021712094457,"si_abs":false},"360 One DynaSIF Active Asset Allocator Long-Short Fund":{"r1m":-0.001598,"r3m":-0.001902,"r6m":0.024316,"si":0.04974,"si_abs":true},"360 One DynaSIF Equity Ex-Top 100 Long-Short Fund":{"r1m":-0.017359,"r3m":0.02081,"r6m":null,"si":0.13215,"si_abs":true},"360 One DynaSIF Equity Long-Short Fund":{"r1m":-0.002083,"r3m":0.025512,"r6m":0.024228,"si":0.06362,"si_abs":true},"Kotak Infinity Hybrid Long-Short Fund":{"r1m":0.011932,"r3m":0.035064000000000005,"r6m":null,"si":0.06860000000000001,"si_abs":true},"ICICI iSIF Active Asset Allocator Long-Short Fund":{"r1m":0.010508,"r3m":0.027233,"r6m":0.054561,"si":0.0588,"si_abs":true},"ICICI iSIF Equity Ex-Top 100 Long-Short Fund":{"r1m":0.003865,"r3m":0.019627,"r6m":0.037961999999999996,"si":0.039,"si_abs":true},"ICICI iSIF Equity Long-Short Fund":{"r1m":0.012844,"r3m":0.040528,"r6m":0.09960200000000001,"si":0.10400000000000001,"si_abs":true},"ICICI iSIF Hybrid Long-Short Fund":{"r1m":0.021313,"r3m":0.069529,"r6m":0.10292899999999999,"si":0.11462,"si_abs":true},"SBI Magnum Hybrid Long-Short Fund":{"r1m":0.014563,"r3m":0.022517,"r6m":0.031641,"si":0.06035787122698566,"si_abs":false},"Mirae Asset Platinum Hybrid Long-Short Fund":{"r1m":0.010601000000000001,"r3m":0.026677,"r6m":0.033519,"si":0.0391,"si_abs":true},"Quants Qsif Active Asset Allocator Long-Short Fund":{"r1m":-0.021322,"r3m":-0.037305000000000005,"r6m":0.251334,"si":0.2898,"si_abs":true},"Quants Qsif Equity Ex-Top 100 Long-Short Fund":{"r1m":-0.031666,"r3m":0.007633999999999999,"r6m":0.13713,"si":0.14236953751251247,"si_abs":false},"Quants Qsif Equity Long-Short Fund":{"r1m":-0.025291,"r3m":0.016165,"r6m":0.073279,"si":0.09965396359740852,"si_abs":false},"Quants Qsif Hybrid Long-Short Fund":{"r1m":-0.020585,"r3m":-0.032943,"r6m":0.23307,"si":0.2456439238857846,"si_abs":false},"Quants Qsif Sector Rotation Long-Short Fund":{"r1m":-0.020108,"r3m":0.023367,"r6m":0.048703,"si":0.0594,"si_abs":true},"HSBC RedHex Hybrid Long-Short Fund":{"r1m":0.003972,"r3m":0.013061,"r6m":null,"si":0.03628,"si_abs":true},"Franklin Sapphire Equity Long-Short SIF":{"r1m":0.014852,"r3m":0.066388,"r6m":0.042866,"si":0.042748999999999995,"si_abs":true},"Tata Titanium Equity Long-Short Fund":{"r1m":0.009393,"r3m":0.057603999999999995,"r6m":0.074862,"si":0.09077,"si_abs":true},"Tata Titanium Hybrid Long-Short Fund":{"r1m":0.011228,"r3m":0.066596,"r6m":0.065973,"si":0.07541280973635911,"si_abs":false},"The Wealth Company WSIF Equity Ex-Top 100 Long-Short Fund":{"r1m":0.022709999999999998,"r3m":0.051729000000000004,"r6m":0.080708,"si":0.10644999999999999,"si_abs":true},"The Wealth Company WSIF Equity Long-Short Fund":{"r1m":0.021103,"r3m":0.075935,"r6m":0.08658300000000001,"si":0.10561999999999999,"si_abs":true},"Prism Hybrid Long-Short Fund":{"r1m":0.00426,"r3m":0.016862,"r6m":null,"si":0.03727,"si_abs":true},"SBI Magnum Equity Ex-Top 100 Long-Short Fund":{"r1m":0.013989,"r3m":0.051505999999999996,"r6m":null,"si":0.024239999999999998,"si_abs":true},"Tata Titanium Active Asset Allocator Long-Short Fund":{"r1m":0.009694000000000001,"r3m":null,"r6m":null,"si":0.02173,"si_abs":true}};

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
    if (window.DATA_DATES) window.DATA_DATES.sif = "15th December 2026";  // baked from SIF_Monitor_15-December-26(Final).xlsx
    if (window.DATA_DATES) window.DATA_DATES.sifDirect = "15th December 2026";  // baked from SIF Monitor_DIRECT as on 15th December 2026.xlsx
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
    //  opts.plan = 'Direct' (the card's Regular/Direct buttons, D141): the figures go to window.DIRECT_PERF, see writeDirect.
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
          if (v == null || String(v).trim() === '') return null;
          if (v instanceof Date) return null;
          var n = Number(v); if (!isFinite(n)) return null;
          var d = n / 100;
          return Math.abs(d) > 10 ? null : d;   // beyond 1000% is a mis-mapped column, not a return
        }
        // The value of a cell of a mapped column: a return as a decimal, an AUM as it stands; null = no figure.
        function cellVal(field, v) {
          if (field !== 'aum') return pctToDec(v);
          return v == null || String(v).trim() === '' || v instanceof Date || !isFinite(Number(v)) ? null : Number(v);
        }
        // What a row holds beside its name: 2 = a figure (a return or an AUM), 1 = only a launch date, exit load or asset
        // type, 0 = nothing: a category heading or a footnote.
        function rowKind(p, r) {
          if (Object.keys(p.colMap).some(function (ci) { return cellVal(p.colMap[ci], cv(p.sheet, r, parseInt(ci, 10))) != null; })) return 2;
          return Object.keys(p.metaMap).some(function (k) { var v = cv(p.sheet, r, p.metaMap[k]); return v != null && String(v).trim() !== ''; }) ? 1 : 0;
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
        // By the whole name; by a part of the name only for a row with figures, so a category heading never matches a SIF (C90).
        function matchRec(nm, kind) {
          var nk = norm(nm); if (!nk) return null;
          if (index[nk]) return index[nk];
          if (kind !== 2) return null;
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

        function resolveAsOn() {
          // As-on precedence, same as the MF Monitor: the picker (explicit intent) beats the file
          // name, which beats whatever the workbook says about itself.
          var d = parseDateLite(opts.asOn);
          var asOnStr = d ? fmtAsOnLite(d) : (typeof opts.asOn === 'string' && opts.asOn.trim() ? opts.asOn.trim() : null);
          if (!asOnStr) {
            // The whole file name is never a parseable date, so pull the date out of it first:
            // "SIF Monitor_31st August 2026.xlsx" or "...2026-08-31.xlsx".
            // The monitor's own name has a two-digit year, "(15-December-26)": written in full first (C141). Only after a month, and only 24 to 39: "30-Nov_02" is a copy number.
            var stem = String((file && file.name) || '').replace(/\.[a-z]+$/i, '')
              .replace(/(?:^|[^\d])(\d{1,2}(?:st|nd|rd|th)?[\s_.-]+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s_.-]+)(2[4-9]|3\d)(?!\d)/i, function (m, a, y) { return ' ' + a + '20' + y; });
            var dm = stem.match(/(\d{1,2})(?:st|nd|rd|th)?[\s_.-]+([A-Za-z]{3,9})[\s_.-]+(\d{4})/)
                  || stem.match(/(\d{4})-(\d{2})-(\d{2})/);
            var fd = dm ? parseDateLite(dm[0]) : null;
            d = fd || fileDate;
            if (d) asOnStr = fmtAsOnLite(d);
          }
          return { asOnStr: asOnStr, navIso: opts.navDate || (d ? isoDayLite(d) : null) };
        }

        // Direct plans (D141): one fresh window.DIRECT_PERF entry per SIF of the page that the file names, for the Regular/Direct
        // switch (H.toDirect), as merge_sif_direct.js bakes them (D130): returns only, a blank is null (a dash), the Regular AUM
        // and launch date stay, no new SIF is added. Names match exactly, never by a part of the name. A SIF the file does not
        // name shows a dash when the file has another date than the Direct figures on the page, else it keeps its figures.
        // noDirect: every return null, so that no Regular figure of any period shows as a Direct one.
        function noDirect() { return { mtd: null, r1m: null, r3m: null, r6m: null, r1y: null, r2y: null, r3y: null, r5y: null, r10y: null, si: null }; }
        function writeDirect(plans) {
          var on = resolveAsOn(), entries = {}, off = [], yearly = 0, figures = 0, dates = window.DATA_DATES || {};
          if (!on.navIso) throw new Error('No date in the file or its name. Choose the "As on" date and load the file again; nothing was changed.');
          plans.forEach(function (p) {
            for (var r = p.HR + 1; r <= p.range.e.r; r++) {
              var nm = String(cv(p.sheet, r, p.nameCol) == null ? '' : cv(p.sheet, r, p.nameCol)).trim();
              if (nm.length > 120 || !DIRECT_NAME.test(nm)) continue;
              var rec = index[norm(nm.replace(/\bdir(ect)?\b/gi, ' '))];
              if (!rec) { off.push(nm); continue; }
              if (entries[rec.name]) throw new Error('This file names "' + rec.name + '" twice; nothing was changed.');
              var e = entries[rec.name] = noDirect();
              Object.keys(p.colMap).forEach(function (ci) {
                var field = p.colMap[ci]; if (field === 'aum') return;
                var v = pctToDec(cv(p.sheet, r, parseInt(ci, 10)));
                if (v == null) return;
                figures++;
                if (field !== 'si') { e[field] = v; return; }
                var t = { inception: rec.inception };
                if (settleSi(t, v, on.navIso)) yearly++;
                e.si = t.si; e.si_abs = t.si_abs !== false;
              });
            }
          });
          var names = Object.keys(entries);
          if (!names.length) return { ok: false, error: 'No Direct SIF plan matched the SIFs on the page. Is this the SIF Monitor of the Direct plans?' + (off.length ? ' Unmatched sample: ' + off.slice(0, 4).join(' | ') : '') };
          if (!figures) throw new Error('No return figure found for the SIFs in this file; nothing was changed.');
          var dp = window.DIRECT_PERF = window.DIRECT_PERF || {}, otherDate = on.asOnStr !== dates.sifDirect;
          var rest = sifRecs.filter(function (f) { return !entries[f.name]; });
          rest.forEach(function (f) { if (otherDate || !dp[f.name]) dp[f.name] = noDirect(); });
          names.forEach(function (k) { dp[k] = entries[k]; });
          dates.sifDirect = on.asOnStr;
          return { ok: true, message: 'Direct SIF plans loaded \u2014 ' + names.length + ' of ' + sifRecs.length + ' SIFs'
            + ' \u00b7 as on ' + on.asOnStr + (dates.sif && dates.sif !== on.asOnStr ? ' (the Regular figures: ' + dates.sif + ')' : '')
            + (yearly ? ' \u00b7 since inception as a yearly rate for ' + yearly + ' scheme(s) one year old or more' : '')
            + (rest.length ? ' \u00b7 not in the file, ' + (otherDate ? 'now a dash' : 'figures kept') + ': ' + rest.length + ' (' + rest.slice(0, 3).map(function (f) { return f.name; }).join(', ') + ')' : '')
            + (off.length ? ' \u00b7 not on the page: ' + off.length + ' (' + off.slice(0, 3).join(', ') + ')' : '') };
        }

        var direct = opts.plan === 'Direct', DIRECT_NAME = /\bdir(ect)?\b/i, NOT_A_SCHEME = /benchmark|average|^total|nifty|^index\b/i;
        // The user may take a refused file for a wrong date, so the message names the date that stays and the button to choose.
        function refuseOtherPlan(nm) {
          var mine = direct ? 'Direct' : 'Regular', theirs = direct ? 'Regular' : 'Direct', at = (window.DATA_DATES || {})[direct ? 'sifDirect' : 'sif'];
          throw new Error('This file holds ' + theirs + ' plans ("' + nm + '"), not ' + mine + ' ones, so nothing was changed. The ' + mine + ' SIF figures stay '
            + (/\d/.test(at || '') ? 'as on ' + at : 'as they were') + '. To load this file, choose ' + theirs + ' on the SIF Monitor card and upload it again.');
        }
        var matched = 0, updatedFields = 0, missed = [], added = [], named = [];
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
          var plan = { sheet: sheet, range: range, HR: HR, nameCol: nameCol, colMap: colMap, metaMap: metaMap };
          // "(G)-Direct Plan" or "-Dir(G)" in a scheme name is a Direct plan, "-Reg(G)" a Regular one: a file of the other plan is
          // refused (C128, D141). The scheme rows decide: a heading or footnote that names the other plan counts only where a
          // scheme row does not name its own plan (C142).
          var REG_NAME = /\breg(ular)?\b/i, own = direct ? DIRECT_NAME : REG_NAME, other = direct ? REG_NAME : DIRECT_NAME;
          var note = '', ownRows = 0, unnamed = 0;
          for (var dr = HR + 1; dr <= range.e.r; dr++) {
            var dn = String(cv(sheet, dr, nameCol) == null ? '' : cv(sheet, dr, nameCol)).trim(), kind = rowKind(plan, dr);
            if (!dn || dn.length > 120) continue;
            if (other.test(dn)) { if (kind) refuseOtherPlan(dn); note = note || dn; }
            else if (own.test(dn)) { if (kind === 2) ownRows++; }
            else if (kind === 2 && !NOT_A_SCHEME.test(dn)) unnamed++;
          }
          if (note && (unnamed || !ownRows)) refuseOtherPlan(note);
          plans.push(plan);
        });
        if (direct) return writeDirect(plans);
        plans.forEach(function (p) {
          var sheet = p.sheet, range = p.range, HR = p.HR, nameCol = p.nameCol, colMap = p.colMap, metaMap = p.metaMap;
          for (var r = HR + 1; r <= range.e.r; r++) {
            var nm = cv(sheet, r, nameCol);
            if (nm == null || String(nm).trim() === '') continue;
            if (NOT_A_SCHEME.test(String(nm).trim())) continue;
            // Accord's disclaimer paragraph sits in the name column below the data. A scheme
            // name is short and a footnote is not \u2014 this also drops any other stray prose.
            if (String(nm).trim().length > 120) continue;
            var kind = rowKind(p, r);
            if (!kind) continue;   // a category heading or a footnote
            var rec = matchRec(nm, kind);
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
              if (window.DIRECT_PERF && !window.DIRECT_PERF[rec.name]) window.DIRECT_PERF[rec.name] = noDirect();   // a dash in Direct mode, not its Regular figures
              sifRecs.push(rec);
              [rec.sif_raw, rec.name].forEach(function (k) { var nk = norm(k); if (nk && !index[nk]) index[nk] = rec; });
              added.push(rec.name);
            }
            var got = false, ret = false;
            Object.keys(colMap).forEach(function (ci) {
              var field = colMap[ci], raw = cv(sheet, r, parseInt(ci, 10));
              var val = cellVal(field, raw);
              if (val != null) { if (field === 'si') freshSi.push([rec, val]); else rec[field] = val; got = true; if (field !== 'aum') ret = true; updatedFields++; }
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
            if (ret) named.push(rec);
          }
        });

        if (matched === 0) return { ok: false, error: 'No SIF schemes matched the file. Ensure it has a "Scheme Name" column and return columns (1M/3M/6M/SI). Unmatched sample: ' + missed.slice(0, 4).join(' | ') };

        var on = resolveAsOn(), asOnStr = on.asOnStr, navIso = on.navIso;
        var yearly = freshSi.filter(function (x) { return settleSi(x[0], x[1], navIso); }).length;
        // A period that the Direct entry does not carry shows a dash in Direct mode, never this file's Regular figure (C166).
        var dp = window.DIRECT_PERF || {}, periods = Object.keys(noDirect());
        named.forEach(function (f) { var e = dp[f.name]; if (e) periods.forEach(function (k) { if (f[k] != null && !(k in e)) e[k] = null; }); });
        // A SIF without a return in the file keeps its figures, so it keeps their date (D142).
        var was = window.DATA_DATES && window.DATA_DATES.sif, kept = sifRecs.filter(function (f) { return named.indexOf(f) < 0; });
        if (asOnStr && window.DATA_DATES) {
          window.DATA_DATES.sif = asOnStr;
          named.forEach(function (f) { delete f.sif_as_on; });
          if (was && was !== asOnStr) kept.forEach(function (f) { f.sif_as_on = f.sif_as_on || was; });
        }

        return { ok: true, freshSi: freshSi.map(function (x) { return { name: x[0].name, abs: x[1] }; }), message: 'SIF Monitor loaded \u2014 ' + matched + ' scheme(s), ' + updatedFields + ' value(s)'
          + (added.length ? (' (+' + added.length + ' new: ' + added.slice(0, 3).join(', ') + ')') : '')
          + (asOnStr ? ' \u00b7 as on ' + asOnStr : '')
          + (yearly ? ' \u00b7 since inception as a yearly rate for ' + yearly + ' scheme(s) one year old or more' : '')
          + (navIso ? '' : ' \u00b7 no date given: every since-inception figure stays absolute (#)' + (was ? ', and the page still shows ' + was + ' for SIFs: choose the "As on" date and load the file again' : ''))
          + (kept.length ? ' \u00b7 no return in the file, figures and date kept: ' + kept.length + ' (' + kept.slice(0, 3).map(function (f) { return f.name; }).join(', ') + ')' : '')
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
