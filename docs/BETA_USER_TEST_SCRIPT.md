# LaunchForge Beta User Test Script

Use this script with each early beta user. Keep the session focused, watch where they hesitate, and record confusing labels, broken actions, mobile friction, and unclear module connections.

## Session Setup

- Ask what they are launching: SaaS, website, game, tool, portfolio, client project, or other.
- Confirm they understand LaunchForge Beta does not guarantee launch success and does not use AI.
- Ask them to share their screen if possible.
- Test desktop first, then repeat key pages at 360px, 390px, and 768px widths.
- Before a public beta invite, confirm `docs/PUBLIC_LAUNCH_CHECKLIST.md` and `docs/FINAL_LAUNCH_REPORT.md` have been reviewed.

## Required 18-Step Beta Scenario

1. **Signup or login**
   - Confirm auth works and the user lands in the dashboard, not a public marketing state.

2. **Complete onboarding**
   - Open `/dashboard/onboarding`, choose a use case, and either create a demo project or continue with a real project.

3. **Create a project**
   - Confirm project basics are saved and the project overview opens.

4. **Generate Launch Radar**
   - Open Launch Radar, generate or review checklist items, and confirm manual checklist wording is clear.

5. **Complete 5 checklist items**
   - Toggle at least five items and confirm readiness score, category progress, and critical blockers update.

6. **Add Brand Vault basics**
   - Add CTA, tone, colors, one tagline, one hashtag, and an optional logo or asset URL.
   - Confirm contrast warnings and external URL guidance are visible when relevant.

7. **Generate, save, and copy a caption**
   - Open Caption Studio, choose a template, edit setup fields, confirm generated preview updates, save it, then copy it.
   - Confirm the saved caption appears in the list and the next-step CTAs make sense.

8. **Create, save, and export a Launch Studio design**
   - Choose format/template, edit headline/body/CTA, save, then export PNG.
   - Confirm canvas text fits, CORS/export guidance is visible, and only the canvas exports.

9. **Enable Dispatch public page**
   - Save public settings and confirm public/private state, slug status, SEO/share card, and mirror sync status are understandable.

10. **Publish an update post**
    - Create a draft, publish it, and confirm it appears on the public updates timeline.

11. **Open public page**
    - Open `/launch/[publicSlug]`, updates timeline, and one post. Confirm disabled/private pages do not expose data.

12. **Run Auto Audit**
    - Run a safe public URL. Also test invalid/unsafe copy if possible.
    - Confirm structured errors, retry guidance, evidence, and can/cannot-verify notes are clear.

13. **Open Launch Health**
    - Confirm Launch Health explains Radar, Audit, Brand, Captions, Studio, Dispatch, Analytics, and profile contributors.
    - Click the weakest-module recommendation.

14. **Open Reports**
    - Confirm manual Radar score, audit summary, and Launch Health are not merged incorrectly.
    - Test copy summary and print report.

15. **Trigger public analytics**
    - Open the public page in a browser session, click CTA, copy/share a link, then confirm analytics eventually appears in dashboard.

16. **Submit beta feedback**
    - Use the dashboard feedback widget. Confirm success state and current page capture.

17. **Check billing limit messaging**
    - Review `/pricing` and `/dashboard/billing`. Confirm plan limits, expiry behavior, locked templates, and “saved work is not deleted” copy are clear.

18. **Open relevant help docs**
    - Visit `/help`, `/help/launch-radar`, `/help/audits`, `/help/captions`, `/help/launch-studio`, `/help/dispatch`, and `/help/launch-health`.

## Module Questions

- Which next action felt most useful?
- Which card or module name felt vague?
- Did the difference between manual Launch Radar and automated website audit make sense?
- Did template selection make sense before arriving in Caption Studio or Launch Studio?
- Did public/private Dispatch state feel safe?
- Did analytics feel honest and lightweight, not overclaimed?

## Admin Follow-Up

- Check `/admin/feedback` for the submitted feedback.
- Check `/admin/support` if the tester used contact/support.
- Check audit diagnostics if Auto Audit failed.
- Check public page moderation and Dispatch repair state if public pages behaved unexpectedly.
- Note any security, billing, or public data concern before inviting the next user.

## Mobile Checkpoints

- `/`, `/pricing`, `/dashboard`, project overview, Radar, Audit, Brand Vault, Captions, Launch Studio, Dispatch, Health, Analytics, Templates, Admin, Review, and public Launch pages at 360px, 390px, and 768px.
- Confirm no horizontal overflow, CTA wrapping, clipped filters, unreadable buttons, canvas overflow, or sticky bars covering inputs.
