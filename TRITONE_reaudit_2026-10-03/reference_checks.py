"""Transparent accounting examples; synthetic inputs, not TRITONE measurements.

Amounts are mol, volumes m^3, concentrations mol/m^3, time s, area m^2,
and permeability m/s. No fitted biological parameters are supplied here.
"""
from math import exp, log, isfinite, ceil
from statistics import NormalDist
import json
import unittest


def finite(value):
    value = float(value)
    if not isfinite(value):
        raise ValueError('Inputs must be finite, quantified observations')
    return value


def nonnegative(value):
    value = finite(value)
    if value < 0:
        raise ValueError('Amounts, volumes and concentrations must be nonnegative')
    return value


def positive(value):
    value = nonnegative(value)
    if value == 0:
        raise ValueError('Volume, area and elapsed time must be positive')
    return value


def receiver_recovered(*, final_volume, final_concentration,
                       initial_amount=0, removed_amounts=(), added_amounts=()):
    """Receiver inventory + disjoint removals - initial/directly added drug.

    final_volume is the volume at the concentration measurement. Removals
    must precede that measurement; do not also count them in pooled effluent.
    This is NET recovered unchanged parent, not gross one-way passage.
    Loss, metabolism or generation inside the receiver breaks its equivalence
    to net barrier transport. Negative results are retained, not clipped.
    """
    return (positive(final_volume) * nonnegative(final_concentration)
            + sum(nonnegative(x) for x in removed_amounts)
            - nonnegative(initial_amount)
            - sum(nonnegative(x) for x in added_amounts))


def passive_closed(*, donor_volume, receiver_volume, donor_c0, receiver_c0,
                   area, permeability, time):
    """Exact two-compartment solution: well mixed, no flow/loss/sampling,
    constant volumes, identical concentration basis, passive linear flux.
    Returns donor and receiver concentrations; not a tissue mechanistic fit.
    """
    vd, vr = positive(donor_volume), positive(receiver_volume)
    cd, cr = nonnegative(donor_c0), nonnegative(receiver_c0)
    rate = positive(area) * nonnegative(permeability) * (1 / vd + 1 / vr)
    ceq = (vd * cd + vr * cr) / (vd + vr)
    decay = exp(-rate * nonnegative(time))
    return ceq + (cd - ceq) * decay, ceq + (cr - ceq) * decay


def invert_passive_closed(*, donor_volume, receiver_volume, donor_c0,
                         receiver_c0, receiver_ct, area, time):
    """Invert the same ideal model. Reject equilibrium/unphysical endpoints.
    Near equilibrium this inversion is noise-sensitive even if finite.
    """
    vd, vr = positive(donor_volume), positive(receiver_volume)
    cd, cr, ct = map(nonnegative, (donor_c0, receiver_c0, receiver_ct))
    denominator = positive(area) * positive(time) * (1 / vd + 1 / vr)
    ceq = (vd * cd + vr * cr) / (vd + vr)
    if ceq == cr:
        raise ValueError('No initial gradient: permeability is unidentifiable')
    ratio = (ceq - ct) / (ceq - cr)
    if not 0 < ratio <= 1:
        raise ValueError('Endpoint is inconsistent with a finite nonnegative passive permeability')
    return -log(ratio) / denominator


def planned_independent_pairs(*, sigma, expected_benefit, useful_margin,
                              alpha=0.05, power=0.8, attrition=0):
    """Normal-approximation planning illustration, one-sided mean benefit test.
    Assumes independent, approximately normal paired differences, known SD.
    It is not adequate for a small-sample clustered confirmation design.
    """
    sigma = positive(sigma)
    gap = finite(expected_benefit) - finite(useful_margin)
    if gap <= 0 or not 0 < alpha < 0.5 or not 0.5 < power < 1 or not 0 <= attrition < 1:
        raise ValueError('Invalid planning assumptions or no benefit beyond margin')
    z = NormalDist()
    complete = ceil(((z.inv_cdf(1-alpha) + z.inv_cdf(power)) * sigma / gap) ** 2)
    return {'complete_pairs': complete, 'attempted_pairs': ceil(complete / (1-attrition))}


def example():
    # 1 mL initially contains 10 nmol; equal initially drug-free receiver.
    args = dict(donor_volume=1e-6, receiver_volume=1e-6, donor_c0=0.01,
                receiver_c0=0, area=1e-4, permeability=1e-6, time=3600)
    cd, cr = passive_closed(**args)
    return {
        'label': 'SYNTHETIC mathematical checks; no measured TRITONE result',
        'closed_model': {'inputs_SI': args, 'donor_final_nmol': cd*1e3,
            'receiver_final_nmol': cr*1e3,
            'total_final_nmol': (cd+cr)*1e3,
            'whole_interval_sink_estimate_m_per_s': 1e-6*cr/(1e-4*3600*0.01),
            'true_model_permeability_m_per_s': 1e-6},
        'sampling_example': {'final_inventory_nmol': 3, 'prior_sample_nmol': 0.2,
            'net_recovered_nmol': receiver_recovered(final_volume=1e-6,
                final_concentration=0.003, removed_amounts=[0.2e-9])*1e9},
        'planning_illustration': planned_independent_pairs(sigma=1,
            expected_benefit=0.75, useful_margin=0.25, attrition=0.2)
    }


class AccountingChecks(unittest.TestCase):
    def test_conservation_and_inverse(self):
        for vd, vr in ((1e-6, 1e-6), (2e-6, 0.4e-6)):
            for cd, cr in ((0.01, 0), (0.001, 0.006)):
                args = dict(donor_volume=vd, receiver_volume=vr, donor_c0=cd,
                            receiver_c0=cr, area=1e-4, time=1800)
                out_d, out_r = passive_closed(**args, permeability=1e-6)
                self.assertAlmostEqual((vd*out_d + vr*out_r)/(vd*cd+vr*cr), 1)
                inferred = invert_passive_closed(**args, receiver_ct=out_r)
                self.assertAlmostEqual(inferred/1e-6, 1)

    def test_zero_time_zero_permeability_and_equilibrium(self):
        args = dict(donor_volume=1e-6, receiver_volume=1e-6, donor_c0=.01,
                    receiver_c0=0, area=1e-4)
        self.assertEqual(passive_closed(**args, permeability=0, time=100), (.01, 0))
        self.assertEqual(passive_closed(**args, permeability=1, time=0), (.01, 0))
        d, r = passive_closed(**args, permeability=1, time=100)
        self.assertEqual(d, r)

    def test_serial_sample_and_replacement(self):
        self.assertAlmostEqual(receiver_recovered(final_volume=1e-6,
            final_concentration=.003, removed_amounts=[.2e-9])*1e9, 3.2)
        self.assertAlmostEqual(receiver_recovered(final_volume=.9e-6,
            final_concentration=.003, removed_amounts=[.2e-9])*1e9, 2.9)
        self.assertAlmostEqual(receiver_recovered(final_volume=1e-6,
            final_concentration=.003, removed_amounts=[.2e-9],
            initial_amount=1e-9, added_amounts=[.5e-9])*1e9, 1.7)

    def test_negative_net_is_not_clipped(self):
        self.assertLess(receiver_recovered(final_volume=1, final_concentration=0,
                                           initial_amount=1), 0)

    def test_unquantified_and_invalid_inputs_rejected(self):
        for value in (float('nan'), float('inf'), -1):
            with self.assertRaises(ValueError):
                receiver_recovered(final_volume=1, final_concentration=value)
        with self.assertRaises(ValueError):
            invert_passive_closed(donor_volume=1, receiver_volume=1, donor_c0=1,
                receiver_c0=1, receiver_ct=1, area=1, time=1)

    def test_planning_is_explicit_and_no_zero_gap(self):
        result = planned_independent_pairs(sigma=1, expected_benefit=.75,
                                          useful_margin=.25, attrition=.2)
        self.assertEqual(result, {'complete_pairs': 25, 'attempted_pairs': 32})
        with self.assertRaises(ValueError):
            planned_independent_pairs(sigma=1, expected_benefit=1, useful_margin=1)


if __name__ == '__main__':
    result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(AccountingChecks))
    if not result.wasSuccessful():
        raise SystemExit(1)
    print(json.dumps(example(), indent=2))
