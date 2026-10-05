// Tritone v2.2-ALU (in-silico variant, 29 Oct 2026): complete signed activation x ternary arithmetic.
// Both +/- N*2^(BIT_W-1) must fit. The minimum width is
// BIT_W + $clog2(N+1), including N=1 and powers of two.
// N=16, BIT_W=8 uses 13-bit internal lanes. The top-level SPI still
// sends 16 signed 16-bit words, with unchanged command and byte framing.
// Historical v2 used 12-bit lanes and wrapped +2048 to -2048.
// All processing elements remain combinational; no multiplier is used.
`default_nettype none
`timescale 1ns / 1ps

module tpu_array #(
    parameter integer N     = 16,      // array dimension N x N
    parameter integer BIT_W = 8,       // activation precision (INT8)

    // Derived port width; manual mismatches fail elaboration.
    parameter integer ACC_W = BIT_W + $clog2(N+1)
)(
    input  wire signed [BIT_W*N - 1:0]  activations,    // N x INT8 packed
    input  wire        [2*N*N - 1:0]    weights,        // N*N x 2-bit packed
    output wire signed [ACC_W*N - 1:0]  partial_sums    // N x INT(ACC_W) packed
);

    // ------------------------------------------------------------------------
    // Compile-time guard on the derived width.
    //
    // If someone writes  tpu_array #(.N(26), .ACC_W(12))  - or overrides the
    // parameters positionally and lands a wrong value in the third slot - the
    // datapath and the port would disagree by exactly the amount that caused
    // the v1 bug. Instantiating an undeclared module makes both iverilog and
    // Gowin EDA stop with "unknown module type", which is the intended
    // outcome. A false generate branch is never elaborated, so this costs
    // nothing when ACC_W is correct.
    // ------------------------------------------------------------------------
    localparam integer ACC_W_REQUIRED = BIT_W + $clog2(N+1);

    generate
        if (N < 1 || BIT_W < 1 || ACC_W != ACC_W_REQUIRED) begin : g_acc_w_guard
            ACC_W_is_derived_do_not_override u_illegal_parameter_override ();
        end
    endgenerate

    genvar row, col;
    generate
        for (row = 0; row < N; row = row + 1) begin : ROW
            // Per-row partial-sum chain. ACC_W bits wide for the WHOLE chain -
            // no intermediate truncation. chain[0] = 0, chain[N] = row output.
            (* keep *) wire signed [ACC_W-1:0] psum_chain [0:N];
            assign psum_chain[0] = {ACC_W{1'b0}};

            for (col = 0; col < N; col = col + 1) begin : COL
                // --- Inlined ternary PE -------------------------------------
                // Decode the 2-bit weight code:
                //   2'b00 -> -1,  2'b01 -> 0,  2'b10 -> +1   (2'b11 -> 0)
                wire [1:0] w_code = weights[2*(row*N + col) +: 2];

                // Activation for this column, sign-extended to ACC_W.
                wire signed [BIT_W-1:0] act =
                    activations[BIT_W*col +: BIT_W];
                wire signed [ACC_W-1:0] act_ext =
                    {{(ACC_W-BIT_W){act[BIT_W-1]}}, act};

                // Ternary multiply as a conditional add/subtract (TRITONE-ALU variant):
                // -act = ~act + 1, so feed (act XOR neg) and carry-in = neg into ONE adder.
                // Same arithmetic as v2.2; written so synthesis can map each PE to a carry chain.
                wire neg = (w_code == 2'b00);                 // weight = -1
                wire nz  = (w_code == 2'b10) | neg;           // weight = +/-1
                wire signed [ACC_W-1:0] opnd =
                    nz ? (act_ext ^ {ACC_W{neg}}) : {ACC_W{1'b0}};
                assign psum_chain[col+1] = psum_chain[col] + opnd + {{(ACC_W-1){1'b0}}, neg};
                // ------------------------------------------------------------
            end

            // End of the chain is this row's output neuron value.
            assign partial_sums[ACC_W*row +: ACC_W] = psum_chain[N];
        end
    endgenerate

endmodule
