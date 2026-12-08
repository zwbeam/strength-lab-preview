# Change a workout day

On **Train**, choose **Change day** beside the next workout heading. Pick today
or a date within the calendar's 83-day forecast, then choose either:

- Keep the remaining schedule.
- Rest on the following scheduled day instead.

For a Monday/Tuesday/Thursday/Friday routine, moving the next opportunity to
Wednesday and choosing Thursday rest gives Wednesday/Friday for the remainder
of that week. The normal weekdays remain saved for subsequent weeks. Recovery
and weekly training limits still apply; an unavailable date cannot be forced.

This is a one-time scheduling choice, not a programming progression. No missed
work is marked completed and no workout is doubled. Cancel changes nothing.
Finish or discard an active workout before moving its day. The control also
waits until an active mobility session is finished.

`calendarMoves` retains the existing queue-key/date format. The optional
`calendarRestDays` map uses the same queue key to remember an explicitly chosen
rest date. Reopening Change day and saving Keep removes that pending move's
previous optional rest choice. Rest dates remain effective even if the moved
workout is missed. Existing backups without the field remain valid; no migration
or storage key change is needed. New backups validate and retain the exceptions.

The calendar projection, training-day predicate, Train availability and Log
calendar use the same exception. The normal schedule and actual training history
are unchanged. Future prescriptions are recalculated from actual work, equipment
and recovery; moving a date does not freeze a future prescription.

Regression coverage: `tests/change-workout-day.js` and
`tests/browser-change-workout-day.cjs` (320/390px, cancellation, Wednesday makeup,
Thursday rest, normal following week, unchanged records/preferences, invalid
past date, reversible choice and offline reload).

Verification: all 130 Node/setup files passed, including the five-year active
coach suite. All 20 browser suites were verified. One mobility restoration test
timed out during the concurrent run; its complete isolated six-case rerun passed
without changing the test. The final Change day and Train-layout suites passed
again after the compact heading adjustment. The existing scheduled-date assertion
now permits the intentional line break while still requiring the correct date.
The new dialog also checks failed-save feedback and a successful retry with no
in-memory schedule change after the failed persistence attempt.
