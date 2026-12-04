# SDS1914.com DNS migration worksheet

Reviewed November 19, 2026 against the supplied Bluehost export `sds1914.com.txt`. It contains 30 records: 2 NS, 5 A, 5 MX, 12 CNAME and 6 TXT. The export declares a default TTL of 3,600 seconds. Earlier public lookups returned 14,400 seconds for the website records. Check the authoritative TTLs before scheduling the switch and allow the old TTL to expire after lowering them.

Names below are relative to `sds1914.com`; `@` means the domain itself. Retain the original export for exact TXT values and rollback. This worksheet records proposed actions. It is not a zone file for import.

## Website and DNS authority

| Host | Type | Exported value | Action |
|---|---|---|---|
| `@` | A | `74.220.219.155` | During the **website** switch at Bluehost, replace with the apex record type and target shown for the verified Netlify project. Save the old A record for rollback. |
| `www` | CNAME | `sds1914.com.` | During the same switch, point to `sds1914.netlify.app`. Test HTTPS on both addresses and confirm the redirect preserves the path. |
| `@` | NS × 2 | `ns1.bluehost.com.`, `ns2.bluehost.com.` | Keep these authoritative during the website switch. During the later **DNS** switch, change the registrar delegation to the four nameservers assigned to the validated Netlify zone. |

**Before changing the apex**, check `ftp`, `cpanel` and `webmail` below. All three currently follow the website's address. An unchanged CNAME will still send clients to the new web host once the apex changes.

## Mail and verification

| Host | Type | Exported value | Action for the new zone |
|---|---|---|---|
| `@` | MX × 5 | `aspmx.l.google.com.`, `alt1.aspmx.l.google.com.`, `alt2.aspmx.l.google.com.`, `alt3.aspmx.l.google.com.`, `alt4.aspmx.l.google.com.` | Copy **all five at priority 0** as exported. Verify against Bluehost again before delegation. |
| `@` | TXT | `google-site-verification=…` | Copy the full existing value from the export. |
| `_dmarc` | TXT | `v=DMARC1; p=none;` | Copy the existing policy. |
| `@` | TXT | `v=spf1 include:_spf.google.com include:sendgrid.net ~all` | The chapter has retired SendGrid. Omit its include from the consolidated SPF policy. |
| `@` | TXT | `v=spf1 ip4:74.220.219.155 a mx include:websitewelcome.com ~all` | Second input to the same review. The bare `a` changes meaning when the website moves. Use **one** verified SPF policy covering the chapter's active senders during overlap. Test it at Bluehost, then carry that tested policy into Netlify. |
| `default._domainkey` | TXT | `v=DKIM1; k=rsa; p=…` | Preserve the complete key during overlap. Its name alone does not identify the sending service. Compare the selector with a signed message and the Workspace findings before retiring it. |

The export has no `google._domainkey` entry. The chapter is checking Google Workspace separately. Record the active selector and signing domain when confirmed. If that record is already in the zone, preserve it once. If a needed key is missing, obtain the exact public value from its owner.

## Retired SendGrid records

| Host | Type | Exported target |
|---|---|---|
| `55689553` | CNAME | `sendgrid.net.` |
| `em1100` | CNAME | `u55689553.wl054.sendgrid.net.` |
| `s1._domainkey` | CNAME | `s1.domainkey.u55689553.wl054.sendgrid.net.` |
| `s2._domainkey` | CNAME | `s2.domainkey.u55689553.wl054.sendgrid.net.` |
| `url1762` | CNAME | `sendgrid.net.` |

The chapter confirmed that it no longer uses SendGrid. Omit these five aliases from the planned Netlify zone. If an old emailed link still needs to work and uses a SendGrid tracking hostname, test that link and handle its hostname separately. Keeping a tracking link working does not require authorizing SendGrid to send mail.

## Bluehost service names

| Hosts | Type | Exported target | Action |
|---|---|---|---|
| `cpanel`, `ftp`, `webmail` | CNAME × 3 | `sds1914.com.` | **Decide before the web switch.** For each name still used, get the supported Bluehost service endpoint and test it with the actual client, protocol and certificate. Update the alias independently or move users to the verified provider URL. Keep access to the old host for rollback. |
| `mail` | A | `74.220.219.155` | Legacy host separate from Google's incoming MX. Preserve while any devices, scripts or legacy mailboxes depend on it. |
| `imap`, `pop`, `smtp` | CNAME × 3 | `mail.sds1914.com.` | Preserve with `mail` during overlap. Confirm any remaining clients have moved and tested successfully before ending Bluehost hosting. |
| `webdisk`, `whm` | A × 2 | `74.220.219.155` | Keep any administrative access still used for the old host. Retire after backup and rollback access are confirmed. |
| `_cpanel-dcv-test-record` | TXT | Token in original export | Confirm with Bluehost whether certificate validation still uses it. Preserve during overlap if uncertain. |
| `localhost` | A | `127.0.0.1` | Omit from the new public zone unless the chapter identifies an intentional dependency. |

## Handoff

- **Received:** Bluehost zone export. **In progress with the chapter:** Workspace signing selector and active sender inventory.
- **Netlify project confirmed:** [sds1914.netlify.app](https://sds1914.netlify.app/) serves the approved homepage content to signed-out visitors. The project shows `apex-loadbalancer.netlify.com` for apex alias/flattening or `75.2.60.5` for its A-record fallback. The last DNS check pointed to Bluehost. The chapter accepted the three deferred legacy URLs for launch. The chapter tested both forms successfully on the Netlify site.
- **Before the web switch:** settle the three apex aliases, validate any legacy sending dependency, and capture current authoritative values for rollback.
- **Before delegation:** compare answers from each assigned Netlify nameserver with the approved worksheet, including all five MX priorities, the single validated SPF policy and the active DKIM selectors. Complete the tests and rollback steps in the [migration plan](bluehost-to-netlify.md).
