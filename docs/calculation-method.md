# MP2 Planner calculation method

This document describes the calculation currently implemented in `index.html`. It explains the app's estimate; it is not an official Pag-IBIG formula or a promise of actual dividends.

## Inputs

- Initial deposit: ₱500 to ₱200,000.
- Monthly contribution: optional, defaults to ₱0. A blank field is treated as ₱0. The maximum is ₱30,000.
- Assumed annual dividend rate: 3% to 10%.
- Single account term: five years, matching the MP2 account maturity modeled here.
- Ladder end month: the last calendar month for scheduled account openings and monthly contributions. The selected month is included. The window can span up to 50 years from the start month. Each account has its own five year term.
- New account frequency: every 6 months, from 6 months through 60 months (for example, 18 months is 1.5 years).
- Start date: the date used to anchor account openings, contribution dates, and anniversaries.

## Account calculation

For each account, let `B` be its balance, `Cₘ` the contribution assigned on a monthly date, and `r` the annual rate as a decimal (for example, 7.12% is 0.0712). Starting balance is the account's opening deposit.

On each monthly step, the app adds that month's contribution, then estimates one month of dividends from the resulting balance:

```text
B ← B + Cₘ
Dₘ = B × r / 12
```

The app adds the 12 monthly dividend estimates together and credits that sum once at the end of the account year:

```text
Dᵧ = sum(Dₘ for the 12 monthly steps in account year y)
Closing balanceᵧ = opening balanceᵧ + sum(Cₘ) + Dᵧ
```

That credited dividend remains in the balance and is included in the next account year's monthly estimates. Dividends are therefore estimated monthly from the running balance and credited/compounded annually. A contribution is counted on the monthly date used by the schedule; the date equal to an account's opening date is not a monthly contribution for that account.

At the end of the single-account five-year term:

```text
Total contributions = initial deposit + all scheduled monthly contributions
Estimated dividends = closing balance − total contributions
Projected value = total contributions + estimated dividends
```

The app rounds displayed peso amounts to the nearest peso. For the single-account five-year term, monthly contribution dates are months 1 through 59; the date at the fifth anniversary is the end boundary and is excluded.

## New account frequency calculation

1. Account #1 opens on the chosen start date. Further accounts open at the selected frequency while their opening date falls in or before the selected end month. No extra account opens just because the end month falls between scheduled openings.
2. The initial deposit goes to account #1 only. Later accounts have no initial deposit.
3. On each monthly contribution date through the selected end month, the monthly contribution is divided evenly among accounts already opened and not yet matured:

   ```text
   Active accounts = accounts where opening date ≤ contribution date < maturity date
   Contribution per active account = monthly contribution ÷ active account count
   ```

   The total contribution across accounts for that month remains the selected monthly contribution. If no account is active, no contribution is allocated.
4. Each ladder account is modeled for a five-year term using the account calculation above. Contributions stop after the selected end month. The account’s dividend calculation continues to its five year maturity.
5. The summary totals the principal, estimated dividends, and maturity values for all accounts opened through the selected end month. As a result, a ladder account opened near the end may mature after the selected end month and still be included at its projected maturity value.

## Example checks

Use start date `2025-01-01` for repeatable schedule dates.

| Mode and assumptions | Total contributions | Estimated dividends | Projected value |
|---|---:|---:|---:|
| Single account; ₱500 initial; ₱0 monthly; 3%; 5 years | ₱500 | ₱80 | ₱580 |
| Single account; ₱50,000 initial; ₱5,000 monthly; 7.12%; 5 years | ₱345,000 | ₱77,680 | ₱422,680 |
| Ladder; ₱50,000 initial; ₱5,000 monthly; 7.12%; 5 years; open every 12 months | ₱345,000 | ₱102,620 | ₱447,620 |

For the five-year new-account example, five accounts open. The first 11 monthly deposits go to one active account; at month 12, the second account opens and the ₱5,000 monthly contribution is split into ₱2,500 per account. The initial ₱50,000 is only in account #1.

## Important interpretation limits

- The dividend rate is a constant user assumption. Actual declared rates can vary.
- This is a monthly balance approximation with annual dividend crediting. It does not model Pag-IBIG's internal daily balance, contribution posting, or official crediting rules.
- The app assumes dividends stay in the account and compound. It does not model the MP2 annual cash payout option.
- No withdrawals, fees, missed contributions, or tax withholding are modeled. The app assumes no tax withholding on dividends.
- The end month sets the opening and contribution window. The summary adds each account’s projected maturity value. Some of that money may become available after the end month.
- The ladder chart currently aligns account periods by each account's age. Its “Year” labels should not be interpreted as a calendar-time portfolio snapshot when accounts open on different dates.

