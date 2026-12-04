# Moving sds1914.com from Bluehost to Netlify

Prepared for the Sigma Delta Sigma chapter on November 19, 2026. This proposed change plan uses public records and the chapter’s supplied Bluehost DNS export. The [record-by-record worksheet](sds1914-dns-worksheet.md) covers all 30 exported records.

## Destination

Keep **https://sds1914.com** as the public address, with `www` redirecting to it. Use Netlify for the public website, HTTPS, forms, redirects and authoritative DNS. Keep Google Workspace for mailboxes, calendars, groups and aliases. Keep Bluehost as the domain registrar for this migration and keep domain renewal active. Netlify supports delegation of an existing domain and currently does not accept transfers of an existing registration from another registrar. If the chapter wants to end its entire Bluehost relationship, moving registration to another registrar can follow as a separate project. [Netlify domain transfers](https://docs.netlify.com/manage/domains/manage-domains/transfer-a-domain/)

Deploy the GitHub replacement site as a static build. Sanity continues to store editorial content. ChapterOps continues to serve member functions and supply public events. The legacy WordPress PHP application, database and plugins need an archive, and each function the chapter still uses needs a working destination.

## Starting point

| Item | Observed on November 19 | Implication |
|---|---|---|
| Registration | Registry lists Bluehost Inc. and expiration on May 27, 2027 | Confirm chapter access, recovery contact, payment method and auto-renew in Bluehost. [Registry record](https://rdap.verisign.com/com/v1/domain/sds1914.com) |
| Authoritative DNS | `ns1.bluehost.com` and `ns2.bluehost.com` | Bluehost is where the first web record change takes effect. |
| Website | Apex A is `74.220.219.155`. `www` is a CNAME to `sds1914.com`. Observed TTL was 14,400 seconds (4 hours). No apex AAAA answer was returned. | Recheck on launch day and save the actual old records for rollback. |
| Incoming email | Five Google MX hosts, all observed at priority **0**: `aspmx.l.google.com` and `alt1` through `alt4.aspmx.l.google.com` | Copy each full hostname and its actual priority from the zone. Keep the working legacy Google configuration through cutover. [Google MX guidance](https://knowledge.workspace.google.com/admin/domains/set-up-mx-records-for-google-workspace) |
| Outgoing email | Two apex TXT records begin with `v=spf1`. One references Bluehost’s IP, `a`, `mx` and `websitewelcome.com`. The other includes Google and SendGrid. | Two applicable SPF policies cause a permanent SPF error for standards-compliant receivers. Resolve this in its own change window. [SPF record selection](https://www.rfc-editor.org/rfc/rfc7208#section-4.5) |
| Other DNS | Google site verification is present. DMARC is `v=DMARC1; p=none;`. The default `google._domainkey` selector returned no record. No apex CAA or parent DS record was observed. | The active DKIM selector may have a different name. Verify it in Google Admin or a signed message and capture all other selectors from the zone. Recheck DS before delegating. |
| Content | WordPress’s public API reports **66 published pages, 1 post and 239 media items**. The replacement repository checks 12 routes and 9 redirect rules. | Private content, plugin transactions and submissions need a separate inventory. A passing build covers only the routes in that check. [WordPress page inventory](https://sds1914.com/wp-json/wp/v2/pages?per_page=100&_fields=link,slug) |
| Netlify | Signed-out checks on November 19 returned HTTP 200 for the homepage, three program pages, events, contact, partnership and thank-you pages. The scholarship banner and three director image files are publicly accessible. [Public Netlify site](https://sds1914.netlify.app/) | The chapter tested both the contact and partnership forms and confirmed they work on the Netlify site. |

## 1. Prepare the replacement and preserve WordPress

- **Account owner:** confirm access to Bluehost domain and DNS controls, WordPress admin, the Netlify project, GitHub, Sanity and Google Workspace admin. Check whether Bluehost resells the Workspace subscription and record which renewal pays for which service. [Bluehost’s Workspace guidance](https://www.bluehost.com/help/article/bh-google-workspace-transfer-domain-away)
- **WordPress owner:** save a matching database dump and full files backup, including uploads, plugins, themes and server configuration. Save form submissions, registrations, payment references and private member data in restricted chapter storage. Test a restore privately with outgoing email and payment integrations disabled. Obtain the complete Bluehost DNS zone export or a complete record listing. Public DNS lookups only reveal queried names. [WordPress backup guide](https://developer.wordpress.org/advanced-administration/security/backup/)
- **Content owner:** make a URL list from WordPress, the sitemap, analytics and links on chapter flyers or emails. Give each URL a destination: same page, migrated content, relevant permanent redirect, or deliberately retired. Assign an owner to every open workflow. Copy media and downloads that need to survive, including linked PDFs and old `/wp-content/uploads/` paths. Verify the replacement from a browser before retiring an old URL.

| Legacy examples | Decision before launch |
|---|---|
| `/scholarships/`, `/rhapsody-in-blue-donations/`, `/tickets-checkout/` | The chapter accepts these three URLs returning 404 at initial launch. Preserve their WordPress content in the archive for a later iteration. |
| `/feeding-our-homeless/`, `/project-restart/`, `/spotlight-on-business/` | Preserve substantive material and any current participation path. Use a program-page redirect only if the destination fulfills the old link’s purpose. |
| `/rhapsody-in-blue-vendors/`, `/tickets-order/`, `/avengers-doomsday-fundraiser/` | Have the event owner identify active campaigns, open orders and destination systems. Test any in-scope registration, donation or purchase path in test mode. Archive closed campaigns. |
| `/coming-events/`, `/past-events/`, `/webinars/`, `/newsletter/` | Map upcoming dates to the public calendar and determine which historical materials and subscriber workflows to keep. |
| `/login/`, `/register/`, `/forgot-user-name/`, `/directory/`, `/chapter-dues/` | Verify the full member journey through ChapterOps. Check old registration and recovery links individually. |
| `/legal/`, `/privacy-policy/` | Identify the approved public text and retain stable links to it. |

- **Netlify owner:** production visitor access has been verified. In **Deploys**, record the published production deploy ID and commit from `beezer1914/SDS_Website` on `main` for rollback.
- The chapter completed the pre-cutover contact and partnership form tests. Confirm Sanity publishing and ChapterOps event changes trigger rebuilds. Test redirects, member sign-in, images and any active scholarship or fundraising flow. Record the working deploy ID.

**Ready for the web switch when** the chapter has a recoverable backup, a complete DNS inventory, a working Netlify URL, and the workflows included in the first release have been tested.

## 2. Protect Google Workspace before touching web traffic

1. The chapter has retired SendGrid. Exclude it from the new SPF policy and use the worksheet’s retirement instructions for its five CNAMEs. Check whether WordPress sends chapter mail directly from Bluehost or relays it through Google, and check any active newsletter or event senders. Use actual mail headers or provider settings. In Google Admin, record the active DKIM selector and verify signing from an outbound message.
2. Have the mail admin consolidate the two apex SPF policies into **one** policy on the current Bluehost DNS. Include all confirmed senders needed during the overlap. In the existing Bluehost policy, `a` follows the website IP, so its meaning changes when the website moves. Evaluate that dependency explicitly and check SPF’s ten-DNS-lookup limit. Recheck Google and transactional mail before the web change. [Google SPF setup](https://knowledge.workspace.google.com/admin/security/set-up-spf)
3. If Google Workspace is the sole sender, the target apex TXT policy is `v=spf1 include:_spf.google.com ~all`. Replace the two old policies with the single approved policy. Send from an outside account to a chapter mailbox and a chapter group or alias. Reply from the chapter and check the received message’s authentication results. If another sender remains active, test it separately. Save the verified DNS values and outcomes.

## 3. Move web traffic first, using Bluehost DNS

1. Pick a window outside event sales, scholarship deadlines and chapter mailings. At least one current web TTL ahead, lower the apex and `www` TTLs to 300 seconds if Bluehost permits. Wait out the previous TTL. Lowering these records does not shorten registrar delegation caching.
2. In the Netlify dashboard, open the `sds1914` app. In the new interface go to **Manage → Your app → Name and address**. In the classic project sidebar go to **Domain management → Production domains → Add a domain → Add a domain you already own**. Add `sds1914.com` as primary and verify `www.sds1914.com` is attached. Complete any requested ownership check. Web routing and nameserver changes happen in separate steps below. [New dashboard guide](https://docs.netlify.com/start/new-netlify-experience/manage-apps/#add-a-domain) · [Classic dashboard guide](https://docs.netlify.com/manage/domains/manage-domains/assign-a-domain-to-your-site-app/)
3. Change only the web routing in Bluehost. For the apex, use the exact target Netlify shows in **Pending DNS verification**. Standard Netlify hosting recommends an ALIAS/ANAME or flattened CNAME to `apex-loadbalancer.netlify.com`; its documented A-record fallback is `75.2.60.5`. For `www`, change the CNAME target to `sds1914.netlify.app`. Check for competing web A/AAAA records. Preserve email records and existing nameservers in this window. [Netlify external DNS instructions](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/)
4. Verify HTTPS for **both** names and that `www` redirects to the matching path on the primary domain. Test from two networks. Repeat the website, form-delivery and external email checks from steps 1–2. Watch 404s, form submissions and support reports. Keep Bluehost WordPress available; avoid edits or parallel transactions on both copies.

**Web rollback:** if visitors hit certificate errors or critical forms, applications or payments fail, restore the saved Bluehost apex and `www` records while Bluehost is authoritative. For an isolated bad Netlify release, republish the known-good deploy. Keep any submissions or transactions received during the window and reconcile them. DNS rollback takes time as caches expire.

## 4. Move authoritative DNS after the website is stable

Use a second window after successful web and email checks. A day or two of stable operation is a reasonable chapter planning target.

1. In the same chapter-owned Netlify team, create or select the DNS zone for `sds1914.com`. Copy every still-required record from the full Bluehost inventory, including the validated SPF, all five MX entries, DKIM, DMARC, verification tokens, service subdomains, SRV records and any delegated child zones. Use Netlify’s managed web records for the connected project. Its own zone supplies the apex NS and SOA records. Save the four nameservers that Netlify assigns.
2. Query **each assigned Netlify nameserver directly** before delegation. Compare mail and service records, including MX priorities, against Bluehost. Check that both website names resolve as Netlify intends. Recheck the parent DS record. Netlify DNS currently lacks DNSSEC support; if a DS has appeared, keep external DNS until the DNSSEC dependency is resolved with the registrar. [Netlify DNS setup](https://docs.netlify.com/manage/domains/set-up-netlify-dns/) · [DNSSEC guidance](https://docs.netlify.com/manage/domains/troubleshooting-tips/)
3. At the **Bluehost registrar**, replace the domain’s nameserver delegation with those four assigned Netlify nameservers. Keep the old Bluehost zone populated and in sync while some resolvers still use it.
4. Check delegation through independent resolvers, then repeat HTTPS, redirects, forms, inbound/outbound mail, aliases and transactional mail. Compare authentication results to the pre-cutover baseline. Keep both zones available through the delegation cache window and until checks consistently pass.

**DNS rollback:** if a record is missing, correct it on the answering zone and mirror the fix on the other zone during propagation. If the new zone is broadly failing, restore the recorded Bluehost nameservers **after checking that the Bluehost zone still serves the working website and mail values**. Returning DNS authority to Bluehost at this stage still routes the site to Netlify. To restore WordPress as well, restore the original web values on the zones still answering.

## 5. Retire the Bluehost web hosting subscription

After approximately 30 days, review missed URLs, form receipts, mail delivery and outstanding event or scholarship activity. Take a final archive and confirm a chapter officer can retrieve it. Confirm billing with Bluehost before canceling **only the WordPress/web hosting subscription**. Retain domain registration and auto-renewal, Google Workspace billing and any service the dependency inventory still lists. Record the Netlify project, DNS zone, renewal owner and recovery contact in the chapter’s shared operations records.

**Current handoff:** the Netlify site is public and the custom domain is awaiting external DNS verification. The last observed apex address was Bluehost at `74.220.219.155`. The chapter has deferred scholarships, Rhapsody in Blue donations and ticket checkout for this release. Both public inquiry pages post to the Netlify form named `contact`. The chapter confirmed both forms work. Next, confirm the WordPress backup and check whether anyone uses the Bluehost service aliases that follow the apex before switching web traffic. Workspace authentication is being reviewed separately.
