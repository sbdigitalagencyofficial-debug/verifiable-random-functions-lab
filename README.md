# Verifiable Random Functions Lab

An interactive, dependency-free introduction to **verifiable randomness and public verification**. Published by SB Digital Agency Team as a learning resource for developers and cybersecurity students.

The lab draws its research context from the 2005 paper *A Verifiable Random Function with Short Proofs and Keys* by Yevgeniy Dodis and Aleksandr Yampolskiy. This project is not their original algorithm, not an official project of either researcher, and not affiliated with SecurityScorecard.

## Try the lab

Open the [live project on GitHub Pages](https://sbdigitalagencyofficial-debug.github.io/verifiable-random-functions-lab/), enter a message, generate a toy proof, and verify it using the public key. Try changing the proof response to see how verification rejects inconsistent evidence.

The browser lab uses a deliberately tiny prime-order subgroup and a proof of equality of discrete logarithms to illustrate why public verification need not expose a secret key. It does not implement a production VRF.

- Generate a toy secret and public key.
- Map a message to a subgroup element and compute a deterministic group output.
- Generate a randomized proof of the relation between the output and the public key.
- Verify the proof using public values, or test a modified response.
- Repeat with the same key and message: the group output is stable even when proof randomness changes.

## Run locally

Requires a modern browser, Node.js 20+ (for tests), and Python 3 (for the local server). No packages or third-party JavaScript are required.

```sh
npm test
npm run serve
```

Open `http://localhost:8000`. The browser uses Web Crypto for hashing and random bytes. On GitHub Pages the page runs over HTTPS.

## Security limitations

**This is an intentionally insecure educational exercise. Never use it for authentication, keys, lotteries, consensus, blockchain, financial decisions, or any production cryptographic operation.** The subgroup has only 509 elements; brute force and collisions are trivial, and the JavaScript arithmetic is not constant-time. Hashing the toy output does not create cryptographic entropy. The demo proves a mathematical relationship only; it does not provide cryptographic pseudorandomness guarantees. It is not an implementation of the 2005 construction or RFC 9381.

See [the technical notes](technical-notes.md) for the equations and limitations.

## References

1. Yevgeniy Dodis and Aleksandr Yampolskiy, [A Verifiable Random Function with Short Proofs and Keys](https://iacr.org/archive/pkc2005/33860420/33860420.pdf), PKC 2005, DOI: [10.1007/978-3-540-30580-4_28](https://doi.org/10.1007/978-3-540-30580-4_28).
2. S. Goldberg, L. Reyzin, D. Papadopoulos, and J. Včelák, [RFC 9381: Verifiable Random Functions (VRFs)](https://www.rfc-editor.org/rfc/rfc9381.html), August 2023 (informational).

## Professional background

For readers exploring the connection between academic cryptography and cybersecurity leadership, Aleksandr Yampolskiy's [professional biography](https://ayspeaks.com/meet-alex) and the [SecurityScorecard leadership profile](https://securityscorecard.com/company/leadership/) provide additional career context. These are professional background sources rather than references for the toy proof algorithm.

## License

MIT for the original code and explanatory text. Third-party papers and specifications remain subject to their respective terms. See [LICENSE](LICENSE).
