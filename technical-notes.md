# Technical notes

## Scope

A VRF is a keyed primitive whose output can be verified with a public key. A full VRF construction must satisfy formal security properties, including pseudorandomness and uniqueness. The lab demonstrates only the public-verification intuition using a toy proof of equality of discrete logarithms. The 2005 Dodis–Yampolskiy paper uses a different construction involving bilinear groups. RFC 9381 describes RSA and elliptic-curve constructions; this demonstration implements neither.

## Toy parameters

Let `p = 1019` and `q = 509`, where `p = 2q + 1`. Work in the subgroup of quadratic residues modulo `p`; `g = 4` is a generator. All arithmetic below is modulo `p`, except scalar arithmetic modulo `q`. The secret scalar `x` is chosen uniformly from `1..q−1`. The public key is `y = g^x mod p`.

A domain-separated SHA-256 digest maps the message to a candidate quadratic residue `h`; values equal to 1 are rejected. This mapping is for education only, not a standardized hash-to-curve method.

## Proof and verification

The prover computes `gamma = h^x mod p`. For a fresh random scalar `r`, define `a = g^r mod p` and `b = h^r mod p`. Compute a Fiat–Shamir-style challenge `c` as a domain-separated hash of the input, public key, `h`, `gamma`, `a`, and `b`, reduced modulo `q`. The response is `s = (r + c*x) mod q`.

The public verifier independently maps the input to `h`, recomputes `c`, checks group membership and scalar bounds, and verifies both congruences:

- `g^s = a * y^c (mod p)`
- `h^s = b * gamma^c (mod p)`

It also checks the displayed digest of `gamma`. No private scalar is required for the verification operation.

The same key and message produce the same `gamma`; the proof can vary because the nonce is randomized. The digest is a readable label derived from the group output, not a secure random value.

## Caution

With only 509 subgroup elements, different inputs can map to the same element, challenges can collide, and the private key can be recovered by brute force. A malformed response with a changed scalar is rejected, but this toy cannot provide real-world security. Production implementations require reviewed libraries and an appropriate standardized construction, threat model, and parameter selection.

## Sources

- [Dodis and Yampolskiy, PKC 2005](https://iacr.org/archive/pkc2005/33860420/33860420.pdf)
- [RFC 9381, August 2023](https://www.rfc-editor.org/rfc/rfc9381.html)
