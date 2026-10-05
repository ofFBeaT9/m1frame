# Tang Nano 9K fit of the corrected 13-bit array (29 Oct 2026, open toolchain)

| Design | LUT4 sites (incl. ALU) | ALU | Result |
|---|---|---|---|
| v2 legacy, 12-bit (TRITONE_reaudit_2026-10-03/before) | 11,682 (135%) | 424 | pack only; Gowin EDA did fit this design on the board |
| v2.2 as written, 13-bit (tritone_v2/hdl/tpu_array.v) | 12,358 (143%) | 424 | placement fails |
| v2.2 with forced carry chains (tpu_array_v22_keepalu.v) | 13,668 (158%) | 6,252 | placement fails |
| **v2.2-GW** (tpu_array_v22_gw.v, Gowin ALU in ADDSUB mode) | **6,808 (79%)** | 3,598 (56%) | **routes**; nextpnr estimate 78.65 MHz vs 27 MHz |

v2.2-GW keeps the interface, widths and derived-width guard of v2.2 and passes the unchanged testbenches:
24,976/24,976 array comparisons, 294/294 SPI comparisons, all parameter-range endpoints (Icarus Verilog 13,
with `gowin_alu_sim.v` = the ALU model from Yosys' gowin/cells_sim.v, specify block removed).

Not sign-off: Apycula timing is single-corner and partly assumes zero wire delay. Next step: build v2.2-GW in
Gowin EDA, compare LUT/ALU counts and timing with the table above, then flash and run `make verify`.

Reproduce (Linux):
```
yosys -p "read_verilog -sv tpu_array_v22_gw.v spi_slave.v top_tang_nano.v; synth_gowin -top top_tang_nano -json top.json"
nextpnr-himbaechel --device GW1NR-LV9QN88PC6/I5 --vopt family=GW1N-9C --vopt cst=tang_nano_9k.cst --json top.json --write pnr.json --freq 27 --seed 1
iverilog -g2012 -o tb tpu_array_v22_gw.v gowin_alu_sim.v tb_tpu_array.v && vvp tb
```
Tools used: Yosys 0.69 (conda-forge), nextpnr-himbaechel-gowin (yowasp 0.11.1), Apycula 0.32, Icarus Verilog 13.0.
