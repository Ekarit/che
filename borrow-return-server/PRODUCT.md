# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Node.js with a dependency-free HTTP server, JSON file storage, and a static HTML/CSS/JavaScript frontend.

## Users

Organization staff who need to borrow and return shared computer equipment. The application also has administrators who manage inventory and borrowing workflows.

## Product Purpose

Let staff view available equipment, request loans, and request returns. Let administrators maintain inventory, approve or reject loan requests, and approve returns.

## Positioning

The product combines equipment availability, borrowing and return records, role-based workflows, and usage reporting in one Thai-first web application, rather than requiring users to manage the process through spreadsheets or disconnected systems.

## Operating Context

The app runs as a local or internal web service. Users sign in, browse available equipment, request items with a due date and contact information, and request returns after approval. Administrators add, edit, and retire equipment, view borrowing history, approve or reject loan requests, approve or reject return requests, and review usage statistics.

## Capabilities and Constraints

- Standard users can register and sign in, view equipment availability, request available equipment, request returns for approved loans, and view their own activity.
- Administrators can add, edit, and retire equipment, view organization-wide loan history, approve or reject loan requests, and approve or reject return requests.
- Preserve the role-based admin and user workflows.
- Preserve Thai as the primary interface language.
- Storage is local JSON in `data/db.json`; do not replace it without a separate product decision.
- Retired equipment remains in storage so existing loan history retains its equipment details.
- The server is implemented with Node.js without additional runtime packages.
- Demo loan data can be seeded for reporting and removed without affecting real records.

## Brand Commitments

- The product name and existing copy identify it as a computer-equipment borrowing and return system.
- The interface is Thai-first.

## Evidence on Hand

- Existing user roles and demo accounts are in `server.js`.
- Equipment inventory, roles, and loan records are stored in `data/db.json`.
- Borrow, return, administration, and reporting workflows are represented in `public/index.html` and `public/app.js`.
- `package.json` defines `npm start` as the start command and requires Node.js 16 or newer.

## Product Principles

- Make availability and due items immediately understandable.
- Keep borrowing and return workflows simple and complete.
- Preserve clear separation between standard-user and administrator capabilities.
- Use real records and state rather than fabricated product claims.
