
from fastembed import TextEmbedding
import numpy as np
from threading import Lock

from config import EMBEDDING_MODEL


class EmbeddingGenerator:
    EMBEDDING_DIMENSION = 384
    BATCH_SIZE = 8

    _model = None
    _model_lock = Lock()
    _inference_lock = Lock()

    def __init__(self):
        pass

    @property
    def model(self):
        if EmbeddingGenerator._model is None:
            with EmbeddingGenerator._model_lock:
                if EmbeddingGenerator._model is None:
                    print(f"Loading embedding model: {EMBEDDING_MODEL}")

                    EmbeddingGenerator._model = TextEmbedding(
                        model_name=EMBEDDING_MODEL
                    )

                    print("Embedding model loaded successfully!")

        return EmbeddingGenerator._model

    def generate_embeddings(self, texts: list[str]) -> np.ndarray:
        if not texts:
            return np.empty(
                (0, self.get_embedding_dimension()),
                dtype="float32"
            )

        embeddings = np.empty(
            (len(texts), self.get_embedding_dimension()),
            dtype="float32"
        )

        with EmbeddingGenerator._inference_lock:
            model = self.model

            for start in range(0, len(texts), self.BATCH_SIZE):
                batch = texts[start:start + self.BATCH_SIZE]

                batch_embeddings = list(
                    model.embed(batch, batch_size=self.BATCH_SIZE)
                )

                if len(batch_embeddings) != len(batch):
                    raise ValueError(
                        "Embedding count does not match input text count."
                    )

                for index, vector in enumerate(batch_embeddings):
                    vector = np.asarray(vector, dtype="float32")

                    if vector.shape != (self.EMBEDDING_DIMENSION,):
                        raise ValueError(
                            f"Invalid embedding dimension: {vector.shape}"
                        )

                    embeddings[start + index] = vector

        return embeddings

    def get_embedding_dimension(self) -> int:
        return self.EMBEDDING_DIMENSION
