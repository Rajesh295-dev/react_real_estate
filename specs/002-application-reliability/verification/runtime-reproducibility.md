# BR07 — Backend verification runtime

Status: prepared; build and acceptance pending.

Build from the pinned official Node image with only package.json, yarn.lock and Prisma schema in the context. Network access is authorized for dependency and engine retrieval only. Puppeteer browser download is skipped for this backend-only runtime. Existing images remain untouched. Functional reproducibility is targeted, not bit-identical layers. Build and qualification logs must be reviewed before closure; account lifecycle and property concurrency totals must be confirmed explicitly. No production access or release authorization.

## BC02 - Qualification result

Status: PASS for functional reconstruction.

Runtime image:
sha256:e7df633bebfdf0fcb4abea6ee7805ee36bd66e830f9b279bec488203085b9232

Linux ARM64, non-root user.
Node.js 22.24.0, Yarn 1.22.22.
Prisma 5.13.0, bcrypt 5.1.1.

All six backend acceptance suites passed.
Bit-identical image reproduction is not claimed.
Browser runtime qualification remains separate.
