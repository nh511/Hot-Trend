# Policy and opportunity record contract

Each record should eventually support these fields:

- `id`: stable local identifier.
- `title`, `source`, `publishedAt`, `url`: traceable source metadata.
- `scope`: province, city, or national upstream scope.
- `sectors`: named industries or themes.
- `regions`: named places.
- `projects`: named projects, programs, or engineering actions.
- `evidenceStage`: `signal`, `implementation`, `demand`, or `validated`.
- `evidenceLabel`: user-facing stage label.
- `sourceFacts`: statements supported directly by the source.
- `inference`: bounded interpretation, never stated as fact.
- `skills`: skills needed to test or deliver the direction.
- `resources`: people, equipment, credentials, capital, or access needed.
- `trial`: time budget, cash budget, validation steps, and stop condition.
- `fit`: `high`, `medium`, or `explore`.
- `priority`: `urgent`, `watch`, or `normal`.
- `demo`: boolean until official ingestion is verified.

Invariants:

1. `demo: true` must be visible in the interface.
2. `sourceFacts` and `inference` must not be rendered as the same type of content.
3. Every trial must include a stop condition.
4. A high-potential sector can be included even when it is outside IT, but the card must expose the skill/resource gap.
