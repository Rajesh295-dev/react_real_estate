import prisma from "./prisma.js";

const MAX_ATTEMPTS = 3;

export async function withTransaction(operation) {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        try {
            return await prisma.$transaction(operation);
        } catch (error) {
            if (
                error?.code !== "P2034" ||
                attempt === MAX_ATTEMPTS
            ) {
                throw error;
            }
        }
    }
}

async function advanceRevision(model, record) {
    const current = record.revision ?? 0;

    if (
        !Number.isInteger(current) ||
        current < 0 ||
        current > 2147483647
    ) {
        throw new Error("Invalid property revision");
    }

    const next = current === 2147483647
        ? 0
        : current + 1;

    await model.update({
        where: { id: record.id },
        data: { revision: next },
        select: { id: true },
    });
}

export async function advancePostRevision(tx, post) {
    return advanceRevision(tx.post, post);
}

export async function advanceUserRevision(tx, user) {
    return advanceRevision(tx.user, user);
}
