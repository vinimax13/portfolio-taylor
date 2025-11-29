-- CreateTable
CREATE TABLE "Payee" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "percentage" REAL NOT NULL,
    "pixKey" TEXT,
    "bankDetails" TEXT,
    "stripeAccountId" TEXT,
    "isActive" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PaymentSplit" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL,
    "payeeId" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "percentage" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "distributedAt" DATETIME,
    "metadata" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PaymentSplit_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PaymentSplit_payeeId_fkey" FOREIGN KEY ("payeeId") REFERENCES "Payee" ("id") ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Payee_email_key" ON "Payee"("email");

-- CreateIndex
CREATE INDEX "PaymentSplit_orderId_idx" ON "PaymentSplit"("orderId");

-- CreateIndex
CREATE INDEX "PaymentSplit_payeeId_idx" ON "PaymentSplit"("payeeId");
