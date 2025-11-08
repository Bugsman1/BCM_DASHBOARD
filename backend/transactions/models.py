from django.db import models


class Transaction(models.Model):
    sender = models.IntegerField(default=1)
    receiver = models.IntegerField(default=2)
    code = models.CharField(max_length=64, db_index=True)
    amount = models.DecimalField(max_digits=14, decimal_places=2)
    currency = models.CharField(max_length=3, default="MRU")
    transaction_type = models.CharField(max_length=32)
    status = models.CharField(max_length=32)
    transaction_date = models.DateTimeField()
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-transaction_date"]

    def __str__(self) -> str:
        return f"{self.code} ({self.status})"
