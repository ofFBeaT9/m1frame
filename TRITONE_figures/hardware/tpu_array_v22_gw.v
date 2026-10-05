// Tritone v2.2-GW (in-silico variant, 29 Oct 2026): the same arithmetic as tpu_array v2.2, written
// with Gowin ALU primitives so each processing element is ONE carry chain in ADDSUB mode:
//   psum_out = psum_in + act (w = +1), psum_in - act (w = -1), psum_in + 0 (w = 0)
// A head cell injects carry-in = 1 for subtraction (two's complement); zero weights gate the operand.
// Interface, widths and the derived-width guard are unchanged. Simulate with yosys gowin/cells_sim.v.
`default_nettype none
`timescale 1ns / 1ps
module tpu_array #(
    parameter integer N     = 16,
    parameter integer BIT_W = 8,
    parameter integer ACC_W = BIT_W + $clog2(N+1)
)(
    input  wire signed [BIT_W*N - 1:0]  activations,
    input  wire        [2*N*N - 1:0]    weights,
    output wire signed [ACC_W*N - 1:0]  partial_sums
);
    localparam integer ACC_W_REQUIRED = BIT_W + $clog2(N+1);
    generate
        if (N < 1 || BIT_W < 1 || ACC_W != ACC_W_REQUIRED) begin : g_acc_w_guard
            ACC_W_is_derived_do_not_override u_illegal_parameter_override ();
        end
    endgenerate
    genvar row, col, b;
    generate
        for (row = 0; row < N; row = row + 1) begin : ROW
            wire [ACC_W-1:0] psum_chain [0:N];
            assign psum_chain[0] = {ACC_W{1'b0}};
            for (col = 0; col < N; col = col + 1) begin : COL
                wire [1:0] w_code = weights[2*(row*N + col) +: 2];
                wire neg = (w_code == 2'b00);               // -1
                wire nz  = (w_code == 2'b10) | neg;          // +/-1 (code 11 -> 0, as before)
                wire [BIT_W-1:0] act = activations[BIT_W*col +: BIT_W];
                wire [ACC_W-1:0] opnd;                       // gated, sign-extended activation
                assign opnd = nz ? {{(ACC_W-BIT_W){act[BIT_W-1]}}, act} : {ACC_W{1'b0}};
                wire [ACC_W:0] c;                            // carry chain
                // Head: COUT = neg (carry-in 1 for subtraction). CUP mode with CIN = 1 gives COUT = I0.
                ALU #(.ALU_MODE(6)) head (.I0(neg), .I1(1'b0), .I3(1'b0), .CIN(1'b1), .SUM(), .COUT(c[0]));
                for (b = 0; b < ACC_W; b = b + 1) begin : BIT
                    ALU #(.ALU_MODE(2)) u (.I0(psum_chain[col][b]), .I1(opnd[b]), .I3(~neg), .CIN(c[b]), .SUM(psum_chain[col+1][b]), .COUT(c[b+1]));
                end
            end
            assign partial_sums[ACC_W*row +: ACC_W] = psum_chain[N];
        end
    endgenerate
endmodule
