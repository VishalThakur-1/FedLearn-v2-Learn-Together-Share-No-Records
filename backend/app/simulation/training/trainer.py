"""
Local training and evaluation.

local_train : what ONE clinic does with its own data in ONE round.
evaluate    : accuracy / loss / precision / recall / F1 on a test set.
"""
import torch
import torch.nn as nn
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score


def local_train(model, X, y, epochs, batch_size, lr, seed):
    """Mini-batch SGD on the clinic's data. Returns the average training loss."""
    model.train()
    optimizer = torch.optim.SGD(model.parameters(), lr=lr)
    loss_fn = nn.CrossEntropyLoss()
    Xt, yt = torch.from_numpy(X), torch.from_numpy(y)
    n = len(yt)
    gen = torch.Generator().manual_seed(seed)          # reproducible shuffling

    total_loss, n_batches = 0.0, 0
    for _ in range(epochs):                            # one epoch = one pass over the data
        order = torch.randperm(n, generator=gen)
        for start in range(0, n, batch_size):          # one batch = a few patients at a time
            idx = order[start:start + batch_size]
            optimizer.zero_grad()
            loss = loss_fn(model(Xt[idx]), yt[idx])    # how wrong are we?
            loss.backward()                            # which way should each number move?
            optimizer.step()                           # move them a little
            total_loss += loss.item()
            n_batches += 1
    return total_loss / max(n_batches, 1)


def evaluate(model, X, y, n_classes):
    """Evaluate on a test set. Two groups: plain precision/recall. Three groups: macro average."""
    model.eval()
    with torch.no_grad():
        logits = model(torch.from_numpy(X))
        loss = nn.functional.cross_entropy(logits, torch.from_numpy(y)).item()
        pred = logits.argmax(dim=1).numpy()
    avg = "binary" if n_classes == 2 else "macro"
    return {
        "loss": float(loss),
        "accuracy": float(accuracy_score(y, pred)),
        "precision": float(precision_score(y, pred, average=avg, zero_division=0)),
        "recall": float(recall_score(y, pred, average=avg, zero_division=0)),
        "f1": float(f1_score(y, pred, average=avg, zero_division=0)),
    }
