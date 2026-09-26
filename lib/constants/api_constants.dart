// API constants.

/// HTTP timeout for the question-fetch request.
///
/// Applies per batch request. The Worker-side LLM timeout is 42 s; 45 s
/// here leaves headroom for network latency.
const Duration kFetchTimeout = Duration(seconds: 45);

/// Max questions per `POST /generate` request. Larger rounds are split into
/// parallel batches because LLM latency grows with output length.
const int kQuestionBatchSize = 5;
