export default function Lab() {
  return (
    <section className="lab" id="lab" aria-labelledby="lab-title">
      <div className="wrap">
        <h2 id="lab-title">I attacked my own site for 12 weeks</h2>
        <div className="lab__text">
          <p>
            That was <strong>Web Security</strong> in Tartu: break it first, then defend it.
          </p>
          <p>
            For <strong>Applied Cryptography</strong> I wrote 13 weekly implementations in Python, up to a working TLS
            client, and implemented the Estonian ID card with its JavaCard applet and certificates.
          </p>
          <p>
            For <strong>Cyberattacks &amp; Response</strong> I wrote 39 lab reports, from Docker escapes to disk
            forensics.
          </p>
        </div>
        <p className="lab__note">Course rules keep the code private, but I&apos;ll gladly walk you through it in an interview.</p>
      </div>
    </section>
  );
}
