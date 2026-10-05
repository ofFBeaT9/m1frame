from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1] / 'tritone_v2'

def edit(name, transform):
    p = ROOT / name
    old = p.read_text(encoding='utf-8')
    new = transform(old)
    assert new != old, name
    p.write_text(new, encoding='utf-8')

def array(s):
    s = s[s.index('`default_nettype'):]
    s = '''// Tritone v2.2: complete signed activation x ternary arithmetic.
// Both +/- N*2^(BIT_W-1) must fit. The minimum width is
// BIT_W + $clog2(N+1), including N=1 and powers of two.
// N=16, BIT_W=8 uses 13-bit internal lanes. The top-level SPI still
// sends 16 signed 16-bit words, with unchanged command and byte framing.
// Historical v2 used 12-bit lanes and wrapped +2048 to -2048.
// All processing elements remain combinational; no multiplier is used.
''' + s
    a = s.index('    // ------------------------------------------------------------------------')
    b = s.index('    parameter integer ACC_W', a)
    s = s[:a] + '    // Derived port width; manual mismatches fail elaboration.\n' + s[b:]
    s = s.replace('BIT_W + $clog2(N)', 'BIT_W + $clog2(N+1)')
    s = s.replace('if (ACC_W != ACC_W_REQUIRED)', 'if (N < 1 || BIT_W < 1 || ACC_W != ACC_W_REQUIRED)')
    return s

edit('hdl/tpu_array.v', array)

def top(s):
    s = s[s.index('`default_nettype'):]
    s = '''// Tritone v2.2 top-level: 13-bit internal sums at N=16, BIT_W=8.
// Protocol unchanged: C0+16 activation bytes; C1+64 weight bytes;
// C2+33 dummy bytes returns 16 INT16 little-endian words at offset 2.
// The former 12-bit v2 cannot represent the positive endpoint +2048.
// Array widening does NOT require a new wire format or weight encoding.
''' + s
    a = s.index('    // Partial-sum lane width.')
    b = s.index('    // Index widths', a)
    s = s[:a] + '    // Must match the array and fit inside the INT16 wire word.\n    localparam integer ACC_W = BIT_W + $clog2(N+1); // 13 at N=16\n    generate\n        if (ACC_W > 16) begin : g_wire_width_guard\n            accumulator_does_not_fit_INT16_protocol u_invalid_width ();\n        end\n    endgenerate\n\n' + s[b:]
    s = s.replace('ACC_W (=12)', 'ACC_W (=13)').replace('16 x INT12', '16 x INT13')
    s = s.replace('Each lane is ACC_W = 12 bits', 'Each lane is ACC_W = 13 bits').replace('top bit (bit 11)', 'top bit (bit 12)')
    return s

edit('hdl/top_tang_nano.v', top)

def driver(s):
    s = s.replace('ACC_W_NOMINAL: int = required_acc_width(N, BIT_W)   # 12', 'ACC_W_NOMINAL: int = required_acc_width(N, BIT_W)   # 13, v2.2')
    s = s.replace('RevisionHypothesis("v2", chain_w=12, readback="v2", known=True),', 'RevisionHypothesis("v2.2", chain_w=13, acc_w=13, readback="v2", known=True),\n        RevisionHypothesis("v2", chain_w=12, acc_w=12, readback="v2", known=True),')
    s = s.replace('RevisionHypothesis("v1", chain_w=9, readback="v1", known=True),', 'RevisionHypothesis("v1", chain_w=9, acc_w=12, readback="v1", known=True),')
    s = s.replace('return self.revision == "v2"', 'return self.revision == "v2.2"')
    s = s.replace('True when the arithmetic matches the correct (v2) datapath.', 'True only for the complete-range v2.2 fingerprint; not a full hardware qualification.')
    s = s.replace('16 independent confirmations', '16 consistency checks sharing the same stimulus and hardware')
    s = s.replace('# 8..12', '# 8..13')
    s = s.replace('Defaults to', 'Defaults to')
    return s

edit('host/tpu_driver.py', driver)

def sim(s):
    s = s.replace('    "V2_SPEC",', '    "V2_SPEC",\n    "V22_SPEC",')
    s = s.replace('#: The correct revision.', '#: Historical v2: positive endpoint overflows.')
    s = s.replace('SPECS: dict[str, BoardSpec] = {"v1": V1_SPEC, "v2": V2_SPEC}', '''V22_SPEC = BoardSpec(
    name="v2.2", chain_w=13, acc_w=13, readback="v2", offset=2,
    description="complete-range 13-bit chain, INT16 response, offset 2",
)

SPECS: dict[str, BoardSpec] = {"v1": V1_SPEC, "v2": V2_SPEC, "v2.2": V22_SPEC}''')
    return s

edit('host/sim_board.py', sim)

def test_array(s):
    s = s.replace('BIT_W + $clog2(N)', 'BIT_W + $clog2(N+1)').replace('= 12 at N = 16', '= 13 at N = 16')
    a = s.index('                if (exp_full > LANE_MAX')
    b = s.index('                got = lane_val(r);', a)
    s = s[:a] + '''                // Full mathematical equality is the requirement. Never
                // substitute a wrapped oracle for an unrepresentable result.
                exp_hw = exp_full;
                if (exp_full > LANE_MAX || exp_full < LANE_MIN)
                    $fatal(1, "Accumulator cannot represent legal input result %0d", exp_full);

''' + s[b:]
    a = s.index('        if (n_unrep > 0) begin')
    b = s.index('        if (n_vectors < 1000)', a)
    s = s[:a] + s[b:]
    s = s.replace('// +2048 needs ACC_W+1 bits. Expect the exact wrap to -2048.', '// +2048 must now return +2048, not the historical wrap to -2048.')
    return s

edit('sim/tb_tpu_array.v', test_array)

def test_top(s):
    s = s.replace('BIT_W + $clog2(N)', 'BIT_W + $clog2(N+1)').replace('// = 12', '// = 13')
    a = s.index('            if (v > LANE_MAX')
    b = s.index('            exp_word = s;', a)
    s = s[:a] + '            s = v; // Independent full-precision reference, no lane wrap.\n' + s[b:]
    a = s.index('                if (hard && (exp_full > LANE_MAX')
    b = s.index('                got_u =', a)
    s = s[:a] + '''                if (hard && (exp_full > LANE_MAX || exp_full < LANE_MIN))
                    $fatal(1, "Legal input exceeds accumulator range: %0d", exp_full);

''' + s[b:]
    return s

edit('sim/tb_top_spi.v', test_top)

def verify(s):
    s = s.replace('ACC_W = required_acc_width(N, BIT_W)          # 12', 'ACC_W = required_acc_width(N, BIT_W)          # 13')
    s = s.replace('# 2048', '# 4096')
    s = s.replace('    rng = np.random.default_rng(seed)', '''    if n_runs < 1 or max_report < 0:
        raise ValueError("n_runs must be positive and max_report nonnegative")
    rng = np.random.default_rng(seed)''')
    s = s.replace('    for run in range(n_runs):\n        acts, weights = make_case(rng)', '''    # Directed extrema are mandatory. Random tests almost never reach +2048.
    directed = [([-128] * N, [[w] * N for _ in range(N)]) for w in (-1, 1)]
    cases = directed + [make_case(rng) for _ in range(n_runs)]
    for run, (acts, weights) in enumerate(cases):''')
    a = s.index('        # A dot product of +2048')
    b = s.index('        tpu.load_weights', a)
    s = s[:a] + '''        representable = all(-ACC_LIMIT <= v < ACC_LIMIT for v in expected)
        if not representable:
            raise AssertionError("Reference outside complete-range contract")

''' + s[b:]
    a = s.index('        if not representable:\n            unrepresentable_runs')
    b = s.index('        if observed == expected:', a+len('        if not representable:'))
    # Remove the entire exclusion branch including its nested conditional.
    b = s.index('        if observed == expected:', s.index('            continue', b))
    s = s[:a] + s[b:]
    s = s.replace('"n_runs": n_runs,', '"n_runs": len(cases),\n        "random_runs": n_runs,\n        "directed_runs": len(directed),')
    s = s.replace('    ok = r["failed"] == 0', '    ok = r["n_runs"] > 0 and r["failed"] == 0 and r["passed"] == r["n_runs"]')
    s = s.replace('choices=["v1", "v2"]', 'choices=["v1", "v2", "v2.2"]')
    s = s.replace('if tpu.profile.revision != "v2":', 'if not tpu.profile.is_correct:')
    s = s.replace("not v2. ", "not complete-range v2.2. ")
    s = s.replace('with the v2 bitstream', 'with a validated v2.2 bitstream')
    s = s.replace('            print("  The board identified as v2 but does not compute v2 results.")\n            print("  That combination is not explained by either known revision:")\n            print("  suspect SPI signal integrity first (--speed 1000000).")', '''            print("  Inspect the recorded failing stimulus. Historical v2 wraps")
            print("  +2048 to -2048; v2.2 must return the full mathematical value.")
            print("  For other mismatches, check both datapath and signal integrity.")''')
    return s

edit('host/run_verification.py', verify)

# All simulator entry points can select the new revision explicitly.
for name in ('host/bench.py','host/pinn_harness.py'):
    edit(name, lambda s: s.replace('choices=("v1", "v2")', 'choices=("v1", "v2", "v2.2")'))

def characterize(s):
    s = s.replace('choices=["v1", "v2"]', 'choices=["v1", "v2", "v2.2"]')
    s = s.replace('if profile.revision == "v2" and', 'if profile.revision == "v2.2" and')
    s = s.replace('v2 (CORRECT) — full 12-bit datapath', 'v2.2 — complete-range 13-bit datapath')
    s = s.replace('RTL REVISION FLASHED:  v2   (the CORRECT revision)', 'DATAPATH FINGERPRINT: v2.2 (13-bit complete range)')
    point = '    elif profile.revision == "v1":'
    s = s.replace(point, '''    elif profile.revision == "v2":
        headline = "v2 — legacy 12-bit datapath; +2048 overflows to -2048"
        print("  " + headline)
        print("  This is not a full-range arithmetic pass. Run exact verification.")
''' + point, 1)
    s = s.replace('the source in hdl/ IS v2.', 'the source in hdl/ is v2.2.')
    s = s.replace('until it reports v2.', 'until the rebuilt design passes complete-range checks.')
    s = s.replace('if revision == "v2":\n        return EXIT_OK', 'if revision == "v2.2":\n        return EXIT_OK')
    s = s.replace('if revision == "v1":\n        return EXIT_V1', 'if revision in ("v1", "v2"):\n        return EXIT_V1')
    return s

edit('host/characterize_board.py', characterize)

def tests(s):
    s = s.replace('    V2_SPEC,', '    V2_SPEC,\n    V22_SPEC,')
    s = s.replace('    assert profile.is_correct', '    assert not profile.is_correct  # v2 lacks the positive endpoint')
    s = s.replace('assert results["v1"] != results["v2"],', 'assert results["v1"] != results["v2.2"],')
    s = s.replace('assert results["v2"] == probe.expect_correct,', 'assert results["v2.2"] == probe.expect_correct,')
    return s

edit('tests/test_host_driver.py', tests)
print('Applied coordinated full-range source, model, simulator and verifier changes.')
