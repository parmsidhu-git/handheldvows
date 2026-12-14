# Email templates

Send these from **contact@handheldvows.com**: Gmail's "From" menu, once send-as is set up (see SETUP.md step 4). Save each one as a Gmail template: Settings → Advanced → Templates → Enable, then in a draft choose ⋮ → Templates → Save draft as template.

Replace anything in [square brackets] before sending.

The automatic "we got your request" email is sent by the Apps Script backend. Its wording is in `backend/Code.gs` (`confirmToCouple_`).

---

## 1. Date confirmed, with checkout link
**When:** within one business day of a request you can fill. Set the Bookings row to `held` first.

**Subject:** You're booked in for [Saturday, June 14]: one step left

> Hi [first name],
>
> Good news: your kit is reserved for [wedding date]. Here's the plan:
>
> - **Package:** [The Single Take] [+ add-ons]
> - **Kit arrives:** [arrival date]
> - **Ship it back by:** [ship-back date], with the prepaid label in the case
> - **Total before tax:** C$[total]
>
> To lock it in, check out here: [Single Take: https://buy.stripe.com/9B64gyabscZD1SiaBmfMA00 | Double Take: https://buy.stripe.com/5kQ00i3N49Nr7cCcJufMA01]
>
> You can add the extras you asked for on the checkout page: [list their add-ons / extra days / second event].
>
> We'll hold the date for 72 hours. At checkout, please give the shipping address and a phone number the courier can reach on delivery day.
>
> Founding couple bonus: send us a short review once your film arrives and we'll refund 15% of your package.
>
> Talk soon,
> [Your name], Handheld Vows

## 2. Date not available
**Subject:** About [wedding date]

> Hi [first name],
>
> Thanks for thinking of us. Unfortunately every [camera / pair of cameras] is already out for [wedding date].
>
> [Option A: We do have a single camera free that weekend, so The Single Take is available for C$1,039.]
> [Option B: If your rehearsal or another event is on a different weekend, we'd love to film that.]
>
> Either way, congratulations, and we hope it's a wonderful day.
>
> [Your name], Handheld Vows

## 3. Kit has shipped
**When:** the day it leaves. Set the row to `shipped`.

**Subject:** Your camera is on its way 🎬

> Hi [first name],
>
> Your kit is on its way and should arrive [arrival date]. Tracking: [link]
>
> When it lands:
> 1. Charge all three batteries overnight.
> 2. Watch our one-minute guide: [video link]
> 3. Pick your first camera person and hand them the shot-list card.
>
> Need help? Reply here or call [weekend help line].
>
> [Your name], Handheld Vows

## 4. Two days before the wedding
**Subject:** Quick tips for [wedding day]

> Hi [first name],
>
> A few things our couples wish they'd known:
>
> - Hand the camera to someone new every hour. Fresh eyes catch different moments.
> - Hold it sideways like a TV. Pinch the strap so it doesn't wobble.
> - Ask guests to say something to the camera. Those clips make the film.
> - Keep a spare battery in a pocket at the reception.
>
> Have the best day.
> [Your name], Handheld Vows

## 5. Return reminder
**When:** the morning of the ship-back date.

**Subject:** Time to send the camera home

> Hi [first name],
>
> Hope it was perfect! Today's the day to send the kit back:
>
> 1. Leave the memory card in the camera. Please don't delete anything.
> 2. Put everything back in the case and stick on the prepaid label.
> 3. Drop it at any [carrier] location, or book a pickup: [link]
>
> Your film arrives within [X] weeks of the kit getting back to us.
>
> [Your name], Handheld Vows

## 6. Your film is ready
**Subject:** Your Handheld Vows film is here

> Hi [first name],
>
> Grab a drink and a comfy seat: your film is ready.
>
> **Watch and download:** [link]
> Every original clip is in the same folder, organized by camera and time.
>
> You get one round of revisions. Reply with any changes within 30 days.
>
> If you loved it, a short review would mean the world: [review link]. Founding couples get 15% of their package refunded when they send one.
>
> We delete our copy 90 days from today, so please download everything.
>
> Congratulations again,
> [Your name], Handheld Vows

## 7. Reminder sign-ups (seasonal)
**Who:** emails in the Reminders sheet. All of them ticked the consent box.

**Subject:** Wedding season is filling up

> Hi there,
>
> You asked us to remind you before dates fill up. [Month] weekends are going fast, and we have [N] kits left for [season].
>
> Check your date: https://handheldvows.com/#book
>
> Handheld Vows · [business mailing address]
> Don't want these? Reply "unsubscribe" and we'll remove you right away.

Commercial emails under CASL must include your mailing address and a working unsubscribe.
