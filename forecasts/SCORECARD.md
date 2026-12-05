# Scorecard – skarpa prognoser

Genereras av `python -m ai_tracker.pipeline scorecard`. Prognosfilerna i `forecasts/<nowcast>/` läses, aldrig ändras. Utfall = **första vintage** (tidigaste `known_from`). Fel = 100 · (log prognos − log utfall). Huvudmodellen är den som stod i filen när prognosen gjordes; övriga varianter är skuggor.

Uppdaterad 2026-12-05.

## N1 – `capex_hyp4`

Inga skarpa prognoser än.

## N2 – `tsmc_revenue_m`

| Period | Origin | Huvudmodell | Prognos | Utfall | Känt från | Fel huvudmodell | Fel B0 | Fel B1 | Fel V1 | Fel B2 | Fel B3 | Fel DF | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-11 | 2026-12-05 | B3 | 576 901.1 |  |  |  |  |  |  |  |  |  | väntar |

Utvärderade: 0 av 1.

### Intervall (grind G-C, docs/mattregister.md)

| Period | 50 % intervall huvudmodell | 80 % intervall huvudmodell | 95 % intervall huvudmodell |
|---|---|---|---|
| 2026-11 | 553 884.1 – 604 965.1 | 530 585.7 – 628 547.6 | 485 136.7 – 683 303.0 |

## N3 – `rev_nvda_datacenter`

Inga skarpa prognoser än.

## N4 – `rev_cloud3`

Inga skarpa prognoser än.

## N5 – `btos_ai_use_v3`

Fel i procentenheter: prognos − utfall.

Inga skarpa prognoser än.

## N6 – `rpo_hyp4`

Inga skarpa prognoser än.

## D2 – prognoser 1–8 kvartal (skugga)

Registrerat i docs/mattregister.md, "2026-11-23 – D2: prognoser 1–8 kvartal" and "2026-11-24 – D2: n i holdout-testet räknas i prognosdagar". En fil per prognosdag i `forecasts/d2/` med banor för h = 1–8 (målkvartal = L + h, L = senast kända kvartal på prognosdagen). Huvudmodell per horisontgrupp = bästa baslinje i utvecklingen (capex: B2 för h1–4, B1 för h5–8; moln: B1), V_kedja är skugga. Varje h poängsätts när dess utfall (första versionen) kommer. Holdouten är stängd och utvärderas aldrig.

Inga D2-prognoser än. Första prognosdag 2027-01-20.
