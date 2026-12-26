/** Every machine learning picture, with its text. The pictures themselves are in views.tsx. */
export interface Topic {
  slug: string; name: string; group: string
  /** One line to remember. */
  line: string
  /** The idea in everyday words. */
  idea: string
  /** What to look for while it moves. */
  look: string[]
  /** Small experiments to do with the controls. */
  tries: string[]
  /** Difficult words, said simply. */
  words: [string, string][]
  /** Where people meet it in real life. */
  use: string
  /** Other words people search for. */
  also?: string
}
export interface Family { id: string; name: string; color: string; clue: string; part: 'Machine learning' | 'Deep learning' | 'Language' }

export const families: Family[] = [
  { id: 'learn', name: 'How a machine learns', color: 'purple', clue: 'Guess, measure the mistake, get a little better', part: 'Machine learning' },
  { id: 'classify', name: 'This or that?', color: 'blue', clue: 'Learn from examples that already have an answer', part: 'Machine learning' },
  { id: 'group', name: 'Learning without answers', color: 'green', clue: 'Find groups and good moves with nobody to tell you', part: 'Machine learning' },
  { id: 'deep', name: 'Neural networks', color: 'orange', clue: 'Many small neurons, layer after layer', part: 'Deep learning' },
  { id: 'words', name: 'Language', color: 'pink', clue: 'Turn words into numbers, then guess the next one', part: 'Language' },
]

export const topics: Topic[] = [
  {
    slug: 'linear-regression', name: 'Linear regression', group: 'learn', line: 'Draw the line with the smallest mistakes.', also: 'least squares mse line fit',
    idea: 'You know the size and the price of ten houses. Draw one straight line through them, and you can guess the price of house number eleven.',
    look: ['Every dot has a short line to the big line. That is the mistake for this house.', 'The mistake is squared, so one big mistake counts more than several small ones.', 'The machine turns and lifts the line a little, again and again, until the squares cannot shrink any more.'],
    tries: ['Find the line yourself with the two sliders, then let the machine try.', 'Drag one house far away from the others. See how much one odd house pulls the line.'],
    words: [['Weight', 'How steep the line is.'], ['Bias term', 'How high the line starts.'], ['Loss', 'One number that says how wrong the line is.'], ['Residual', 'The gap between a dot and the line.']], use: 'House prices, sales forecasts, how long a delivery will take.',
  },
  {
    slug: 'gradient-descent', name: 'Gradient descent', group: 'learn', line: 'Feel the slope, take a small step down, repeat.', also: 'learning rate momentum adam optimizer sgd local minimum',
    idea: 'You stand on a hill in thick fog and want to reach the valley. You cannot see it, but your feet feel which way is down. So you take one step down, and feel again.',
    look: ['The slope is steep far from the valley, so the first steps are big.', 'Near the bottom the ground is flat, so the steps get small on their own.', 'The learning rate decides the size of each step.'],
    tries: ['Set the learning rate to 0.05, then 2, then 4.2. Too slow, good, too wild.', 'Choose two valleys and start on the left side. The ball gets stuck in the smaller valley.', 'Open the race and raise the learning rate to 1.65.'],
    words: [['Gradient', 'The slope under your feet.'], ['Learning rate', 'How big one step is.'], ['Local minimum', 'A valley that is not the deepest one.'], ['Optimizer', 'The rule for taking steps, such as Adam.']], use: 'Almost every neural network learns this way, from face unlock to chatbots.',
  },
  {
    slug: 'bias-variance', name: 'Bias and variance', group: 'learn', line: 'Bias is wrong every time. Variance is different every time.', also: 'overfitting underfitting tradeoff',
    idea: 'A student who learns one rule for everything makes the same mistake each time: that is bias. A student who learns the book by heart panics when a question changes: that is variance.',
    look: ['A straight line cannot follow the wave. All samples give nearly the same wrong line: high bias.', 'A very bendy curve touches every dot, and looks different for each sample: high variance.', 'The total mistake is lowest in the middle.'],
    tries: ['Move the slider from 1 to 9 and watch which dartboard lights up.', 'At 9, press “Take a new sample” a few times. At 3, do the same.'],
    words: [['Underfitting', 'The model is too simple, and misses the pattern.'], ['Overfitting', 'The model learns the noise by heart, and fails on new data.'], ['Noise', 'Random wobble that has no meaning.']], use: 'Choosing how big a model should be, and noticing when it only learned by heart.',
  },
  {
    slug: 'confusion-matrix', name: 'False positives and false negatives', group: 'learn', line: 'False alarm, or missed it: which one hurts more?', also: 'confusion matrix precision recall accuracy f1 roc auc threshold type 1 type 2 error',
    idea: 'A test can be wrong in two ways. It shouts when nothing is there: a false positive. Or it stays silent when something is there: a false negative.',
    look: ['Move the line to the left: fewer cases are missed, but there are more false alarms.', 'Move it to the right: fewer false alarms, but more cases are missed.', 'You can trade one mistake for the other. Only a better model lowers both.'],
    tries: ['Find a line where nobody sick is missed. How many false alarms does it cost?', 'Switch to the spam filter and ask again which mistake is worse.', 'Make sick people rare and put the line at 100. Look at accuracy.'],
    words: [['Positive', 'The test says yes. It does not mean good.'], ['Precision', 'When it says yes, how often is that true?'], ['Recall', 'Of all real cases, how many did it find?'], ['Threshold', 'The line between yes and no.']], use: 'Medical tests, spam filters, fraud checks, airport scanners.',
  },
  {
    slug: 'knn', name: 'K-nearest neighbours', group: 'classify', line: 'Ask the closest neighbours and let them vote.', also: 'knn k nearest neighbor',
    idea: 'You find a new fruit and do not know its name. You look at the fruits that are most like it. If four of the five closest are mangoes, it is probably a mango.',
    look: ['A circle grows until it holds K neighbours.', 'Each neighbour has one vote. The group with most votes wins.', 'Nothing is learned beforehand. All the work happens when you ask.'],
    tries: ['Drag the new fruit slowly across a border and watch the votes flip.', 'Compare K = 1 with K = 25. Small K gives ragged borders, large K gives smooth ones.'],
    words: [['K', 'How many neighbours may vote.'], ['Distance', 'How different two examples are.'], ['Decision border', 'The place where the answer changes.']], use: '“People like you also bought”, finding similar photos or songs.',
  },
  {
    slug: 'logistic-regression', name: 'Logistic regression', group: 'classify', line: 'Bend the line into an S, and read it as a chance.', also: 'sigmoid log loss binary classification',
    idea: 'How likely is it that a student passes after five hours of study? A straight line could say 130 percent. An S-shaped curve always stays between 0 and 100 percent.',
    look: ['Students who failed are at the bottom, students who passed are at the top.', 'The S moves and gets steeper until it fits both groups.', 'Where the curve crosses 50 percent, the answer changes from fail to pass.'],
    tries: ['Drag along the picture to read the chance for any number of hours.', 'Press reset and train again. Watch when the border stops moving and only the steepness still changes.'],
    words: [['Sigmoid', 'The S-shaped curve that squeezes any number between 0 and 1.'], ['Probability', 'A chance between 0 and 1.'], ['Log loss', 'A penalty that is very large for being sure and wrong.']], use: 'Will this customer leave? Will this loan be paid back?',
  },
  {
    slug: 'svm', name: 'Support vector machine', group: 'classify', line: 'Build the widest possible road between two groups.', also: 'svm margin kernel trick support vectors',
    idea: 'Two villages need a road between them. Many roads would fit. The safest one is the widest, because it stays as far as possible from the houses on both sides.',
    look: ['Only the houses at the edge of the road hold it in place. They have a ring.', 'You could remove all other houses, and the road would not move.', 'If no straight road fits, lift the points into a third dimension and cut there.'],
    tries: ['With the mixed villages, move the strictness from low to high and watch the road get narrow.', 'Choose the ring, then lift the points with the slider.'],
    words: [['Margin', 'The width of the road.'], ['Support vectors', 'The points that hold the road in place.'], ['Kernel trick', 'Working as if the points were lifted, without really moving them.']], use: 'Reading handwriting, sorting text, small data sets with clear borders.',
  },
  {
    slug: 'decision-tree', name: 'Decision tree', group: 'classify', line: 'Ask one yes-or-no question after another.', also: 'gini impurity split entropy cart',
    idea: 'Can we play cricket today? Is it too cold? Is it too humid? Each answer leads to the next question, until you know.',
    look: ['Every question cuts the picture with one straight line.', 'The tree picks the question that leaves the cleanest groups on both sides.', 'It stops when a group has only one kind, or when the tree is deep enough.'],
    tries: ['When the tree is ready, click on the picture. The point falls through the questions.', 'Raise the depth to 6. The tree starts to build tiny boxes around single dots: overfitting.'],
    words: [['Node', 'A place in the tree where one question is asked.'], ['Leaf', 'An end of the tree, with an answer.'], ['Gini', 'How mixed a group is. 0 means everyone is the same.']], use: 'Loan decisions, medical checklists, any case where people ask “why?”.',
  },
  {
    slug: 'random-forest', name: 'Random forest', group: 'classify', line: 'Many trees see different data. Then they vote.', also: 'bagging bootstrap ensemble',
    idea: 'One friend can give bad advice. Ask 25 friends who have seen different things, and the majority is right more often.',
    look: ['Every tree gets its own random mix of the data, so each small picture looks different.', 'Single trees are often wrong, in different places.', 'The votes are added up, and the odd corners disappear.'],
    tries: ['Click on the big picture and see how each tree votes at that place.', 'Go from 1 tree to 40 and compare the score on new days.'],
    words: [['Bootstrap', 'Drawing a random sample, where the same day can come up twice.'], ['Bagging', 'Training many models on such samples and combining them.'], ['Ensemble', 'A team of models.']], use: 'Fraud checks, crop and weather data, tables with many columns.',
  },
  {
    slug: 'gradient-boosting', name: 'Gradient boosting', group: 'classify', line: 'Each small tree repairs what is still wrong.', also: 'xgboost lightgbm adaboost residual ensemble',
    idea: 'One painter makes a rough picture. The next one looks only at what is still wrong and fixes a little. After thirty painters the picture is good.',
    look: ['The first guess is a flat line: the average.', 'The picture on the right shows only what is still wrong.', 'Each new tree is tiny and asks one question. Together they follow the wave.'],
    tries: ['Set the learning rate to 1 and step forward. It learns fast, but the curve gets jumpy.', 'Set it to 0.1 and see how many trees it needs.'],
    words: [['Residual', 'What is left over: the true value minus the guess.'], ['Stump', 'A tree with only one question.'], ['Learning rate', 'How much of each repair is used.']], use: 'XGBoost and LightGBM: often the best choice for data in tables.',
  },
  {
    slug: 'k-means', name: 'K-means clustering', group: 'group', line: 'Join the nearest centre, move the centre, repeat.', also: 'kmeans cluster centroid elbow inertia',
    idea: 'You want to open four tea stalls in a town. Put them anywhere. Each person walks to the nearest one. Then move each stall to the middle of its people, and repeat.',
    look: ['Step one: every dot takes the colour of its nearest centre.', 'Step two: every centre moves to the middle of its dots.', 'When no dot changes its colour, it is finished.'],
    tries: ['Press “New start” a few times. A bad start can end in a bad result.', 'Try different K. In the elbow chart the curve bends at 4, because there are four real groups.'],
    words: [['Cluster', 'A group of examples that are close together.'], ['Centroid', 'The middle of a group.'], ['Elbow', 'The number of groups after which more groups hardly help.']], use: 'Groups of customers, colours in a picture, places for shops.',
  },
  {
    slug: 'dbscan', name: 'DBSCAN clustering', group: 'group', line: 'A group grows from neighbour to neighbour.', also: 'density clustering noise outlier',
    idea: 'A rumour spreads in a crowd. Everyone tells the people within reach. Where the crowd is thick it runs on, and where nobody is near it stops.',
    look: ['A dot with enough neighbours starts a group, and passes it on.', 'The group can take any shape, even a half moon.', 'Dots that nobody can reach stay grey. They are noise.'],
    tries: ['Make the reach very small, then very large.', 'Turn on “Compare with K-means” and see where it cuts the moons.'],
    words: [['Reach (eps)', 'How far one dot can look.'], ['Core point', 'A dot with enough neighbours.'], ['Noise', 'A dot that belongs to no group.']], use: 'Finding busy places on a map, or strange payments that fit nowhere.',
  },
  {
    slug: 'hierarchical-clustering', name: 'Hierarchical clustering', group: 'group', line: 'Join the two closest, again and again.', also: 'dendrogram agglomerative linkage tree',
    idea: 'Build a family tree. First join the two people who are most alike. Then the next two. In the end everybody is in one big family.',
    look: ['Each step joins the two closest groups.', 'The higher the bar on the right, the further apart the groups were.', 'Cut the tree at any height, and you get your groups.'],
    tries: ['Move the cut up and down after the tree is finished.', 'Look for the longest gap without any bar. That is a good place to cut.'],
    words: [['Dendrogram', 'The tree picture on the right.'], ['Linkage', 'How the distance between two groups is measured. Here it is the average.']], use: 'Family trees of animals and languages, sorting documents.',
  },
  {
    slug: 'pca', name: 'PCA', group: 'group', line: 'Turn the picture until its shadow is widest.', also: 'principal component analysis dimensionality reduction variance eigenvector',
    idea: 'Hold your hand in front of a lamp. From one side the shadow shows all five fingers, from another side only a thin line. PCA looks for the side with the best shadow.',
    look: ['Every dot drops onto the line. That is its shadow.', 'The more the shadows spread, the more of the information is kept.', 'The best line runs along the long side of the cloud.'],
    tries: ['Turn the line by hand and try to reach the highest percentage.', 'Press “Flatten”. Two numbers per dot become one, and most of the picture survives.'],
    words: [['Component', 'A new direction made from the old ones.'], ['Variance', 'How much the values spread.'], ['Dimension', 'One number that describes an example.']], use: 'Showing data with hundreds of columns on one flat page, making data smaller.',
  },
  {
    slug: 'q-learning', name: 'Reinforcement learning', group: 'group', line: 'Try, get a reward, remember what worked.', also: 'q-learning reward agent policy exploration',
    idea: 'Nobody explains the game. The robot walks around, falls into holes, and finds the treasure by luck. Bit by bit it remembers which moves were good.',
    look: ['At first the robot stumbles around at random.', 'Orange fields are good places to be, purple ones are dangerous.', 'The good value spreads backwards from the treasure to the start.'],
    tries: ['Set curiosity to 0 percent and reset. The robot may never find the best way.', 'Set it to 100 percent. It learns the map, but keeps falling into holes.'],
    words: [['Agent', 'The one who acts, here the robot.'], ['Reward', 'Points for a move: +10 for the treasure, −10 for a hole.'], ['Policy', 'The best known move for every field.'], ['Exploration', 'Trying something new instead of the best known move.']], use: 'Game players, robots, and teaching chatbots which answers people prefer.',
  },
  {
    slug: 'neuron', name: 'One neuron', group: 'deep', line: 'Multiply, add up, then decide how loud to answer.', also: 'perceptron activation function relu sigmoid tanh weight bias',
    idea: 'Shall I go out and play? The weather counts a lot, friends count too, and homework counts against it. A neuron adds these up and gives one answer.',
    look: ['Each input is multiplied by its weight. A thick line is a strong weight.', 'Orange lines push the answer up, purple lines push it down.', 'The activation function turns the sum into the final answer.'],
    tries: ['Give homework a strong negative weight and see when it wins.', 'Switch between ReLU, sigmoid and tanh with the same sum.'],
    words: [['Weight', 'How important an input is.'], ['Bias', 'A push that is always there, like being lazy or eager.'], ['Activation', 'The curve that decides how the sum leaves the neuron.']], use: 'It is the one building block of every neural network.',
  },
  {
    slug: 'neural-network', name: 'Neural network playground', group: 'deep', line: 'Simple lines join into complex shapes.', also: 'ann mlp hidden layer epoch training playground deep network',
    idea: 'One neuron can only draw one straight border. Put several next to each other and behind each other, and their lines join into circles, moons and spirals.',
    look: ['Each small square shows what one neuron sees in the whole picture.', 'Early layers see simple halves. Later layers see curved shapes.', 'The lines get thicker as weights grow. The mistake falls as the colours fit the dots.'],
    tries: ['Try the ring with one hidden neuron, then with four.', 'Choose the spiral with two layers of 8. It needs a while.', 'Set the activation to “None”. No number of layers helps now.'],
    words: [['Hidden layer', 'Neurons between the input and the answer.'], ['Epoch', 'One look at all the examples.'], ['Training', 'Changing the weights so that the mistake gets smaller.']], use: 'Photos, voices, translation, driving help: all start from this idea.',
  },
  {
    slug: 'backpropagation', name: 'Backpropagation', group: 'deep', line: 'Send the mistake back, and give each weight its share of the blame.', also: 'chain rule forward pass backward pass gradient training',
    idea: 'The soup is too salty. The cook asks backwards: who added the salt, and how much? Everyone corrects a little, by the size of their share.',
    look: ['Forward: numbers travel from left to right and give an answer.', 'The answer is compared with the target.', 'Backward: the blame travels from right to left along the same lines.', 'Every weight moves a little, and the next answer is better.'],
    tries: ['Follow one weight from the blame to its new value.', 'Play a second and third round and see the mistake get smaller.'],
    words: [['Forward pass', 'Working out the answer.'], ['Backward pass', 'Working out who is to blame.'], ['Chain rule', 'Multiplying the slopes along the way back.']], use: 'This is how every network in this section was trained.',
  },
  {
    slug: 'convolution', name: 'Convolution and pooling', group: 'deep', line: 'Slide a small window over the picture and look for one pattern.', also: 'filter kernel feature map stride max pooling relu cnn',
    idea: 'You search a big wall with a small torch. At each place you ask the same question: is there an edge here? The answers make a new, smaller picture.',
    look: ['Nine pixels are multiplied by nine filter numbers and added up. That gives one new pixel.', 'The same filter is used everywhere, so it finds the pattern in any place.', 'ReLU removes everything below zero. Pooling keeps only the strongest of four.'],
    tries: ['Draw your own picture by clicking on the pixels.', 'Compare upright edges with flat edges on the same picture.', 'Touch any result pixel to see where it came from.'],
    words: [['Filter or kernel', 'The small window of numbers.'], ['Feature map', 'The new picture that shows where the pattern is.'], ['Pooling', 'Shrinking the picture while keeping the strongest signals.']], use: 'Blur and sharpen in photo apps, and the first layers of image recognition.',
  },
  {
    slug: 'cnn', name: 'CNN: draw a digit', group: 'deep', line: 'Edges, then shapes, then a digit.', also: 'convolutional neural network image recognition mnist handwriting feature map',
    idea: 'You draw a number, and a small network reads it. First it finds short edges, then it joins them into curves and corners, and at the end it votes for a digit.',
    look: ['Layer one: six filters, each finds a different kind of edge.', 'Pooling makes the pictures smaller, but keeps the strong places.', 'Layer two joins the edges into bigger parts.', 'The last layer weighs 108 numbers and gives each digit a chance.'],
    tries: ['Draw a 7, then add a bar in the middle.', 'Draw something that is not a digit. The network must still choose one: it cannot say “I do not know”.', 'Touch a feature map to see its filter.'],
    words: [['Convolution layer', 'Many filters working on the same picture.'], ['Flatten', 'Putting all small pictures into one long row of numbers.'], ['Softmax', 'Turns scores into chances that add up to 100 percent.']], use: 'Reading cheques and number plates, X-ray pictures, face unlock.',
  },
  {
    slug: 'rnn-lstm', name: 'RNN and LSTM', group: 'deep', line: 'Read one word at a time and carry a memory along.', also: 'recurrent neural network long short term memory vanishing gradient sequence gate',
    idea: 'You read a long sentence word by word. A simple reader forgets the beginning. An LSTM has a notebook and decides what to keep and what to cross out.',
    look: ['The six squares are the memory. Each word changes them.', 'The bars show how much of every word is still in the memory.', 'In the simple RNN the first word fades quickly. In the LSTM it lasts.'],
    tries: ['Switch between RNN and LSTM at the last word.', 'Type a longer sentence of your own.'],
    words: [['Hidden state', 'The memory that is passed from word to word.'], ['Gate', 'A small neuron that decides how much to keep, add or show.'], ['Vanishing gradient', 'The signal from early words gets too weak to learn from.']], use: 'Older translators, voice typing and forecasts. Transformers have replaced it in most language models.',
  },
  {
    slug: 'nlu', name: 'Understanding a sentence', group: 'words', line: 'Cut it, tag it, and find out what the person wants.', also: 'nlu nlp natural language understanding tokenization stemming pos tagging ner named entity intent stop words',
    idea: 'You tell your phone “Book a flight to Delhi tomorrow”. It must find three things: what you want, where to, and when. It does this step by step.',
    look: ['The sentence is cut into words, and small words lose importance.', 'Every word gets a type, such as verb or noun.', 'Places, times and names are picked out as details.', 'The words that are left vote for what you want.'],
    tries: ['Write your own sentence, for example “wake me up at 7 am”.', 'Write something it was not trained for and see how unsure it gets.'],
    words: [['Token', 'One piece of text, here one word.'], ['Stemming', 'Cutting a word down to its root: playing becomes play.'], ['Entity', 'A detail with a type, such as a place or a time.'], ['Intent', 'What the person wants to happen.']], use: 'Voice assistants, chat support, search boxes.',
  },
  {
    slug: 'naive-bayes', name: 'Naive Bayes spam filter', group: 'words', line: 'Every word pulls towards spam or away from it.', also: 'probability bayes theorem text classification',
    idea: 'Every word in a message pulls on a rope. “Free” and “prize” pull towards spam, “lunch” and “notes” pull the other way. The stronger side wins.',
    look: ['The filter counted words in 8 spam and 8 good messages.', 'A word seen more often in spam pulls to that side.', 'All pulls are added up and turned into a chance.'],
    tries: ['Write “free lunch at home” and see both sides pull.', 'Add one spam word to a friendly message.'],
    words: [['Naive', 'It treats every word alone and ignores the order.'], ['Prior', 'How common spam is before reading anything.'], ['Smoothing', 'Adding one to each count, so an unseen word is never impossible.']], use: 'The first good spam filters, and quick sorting of reviews.',
  },
  {
    slug: 'tf-idf', name: 'TF-IDF search', group: 'words', line: 'Rare words say more than common ones.', also: 'bag of words term frequency inverse document frequency cosine similarity search',
    idea: 'The word “the” is in every page, so it tells you nothing. “Rocket” is in only one, so it tells you a lot. TF-IDF gives each word its worth.',
    look: ['First, count how often every word is in each text.', 'Then lower the words that are in many texts. “The” falls to zero.', 'The search compares your words with each text and ranks them.'],
    tries: ['Switch between counts and TF-IDF and watch “the” disappear.', 'Search for “team”, then for “rocket team”.'],
    words: [['Bag of words', 'Only counts matter, the order is thrown away.'], ['TF', 'How often the word is in this text.'], ['IDF', 'How rare the word is in all texts.'], ['Cosine similarity', 'How much two lists of numbers point the same way.']], use: 'Search in documents, finding similar articles, key words.',
  },
  {
    slug: 'word-embeddings', name: 'Word embeddings', group: 'words', line: 'Words with a similar meaning live close together.', also: 'word2vec glove vector king queen analogy',
    idea: 'Give each word a place on a map. Fruits live in one street and countries in another. Even the way between words has a meaning.',
    look: ['Similar words stand close to each other.', 'The step from man to woman is the same as from king to queen.', 'So you can calculate with words: king − man + woman lands next to queen.'],
    tries: ['Play each of the four word sums.', 'Click on a word to see its nearest neighbours.'],
    words: [['Embedding', 'The list of numbers that stands for a word.'], ['Vector', 'A list of numbers, or an arrow on the map.'], ['Analogy', 'A is to B as C is to what?']], use: 'Search that finds “cheap” when you type “low price”, and the first layer of every language model.',
  },
  {
    slug: 'attention', name: 'Attention', group: 'words', line: 'Every word asks: which other words matter to me?', also: 'self attention query key value softmax heads',
    idea: '“The cat did not cross the road because it was tired.” Who was tired? You look back and find the cat. Attention lets a machine look back in the same way.',
    look: ['The chosen word sends out a question, the query. Every word holds up a label, the key.', 'Where question and label fit, the score is high.', 'Softmax turns the scores into shares that add up to 100 percent.', 'The word then takes in the meaning of the others, by their shares.'],
    tries: ['Click “it”, then change the last word from tired to wide. The attention jumps to another noun.', 'Switch to the second head. It has a different job.'],
    words: [['Query', 'What this word is looking for.'], ['Key', 'What a word has to offer.'], ['Value', 'The meaning that is passed on.'], ['Head', 'One set of questions. Real models use many at once.']], use: 'The heart of ChatGPT, Claude, Gemini and modern translators.',
  },
  {
    slug: 'positional-encoding', name: 'Positional encoding', group: 'words', line: 'Every place in the sentence gets its own pattern of waves.', also: 'sin cos position order transformer',
    idea: 'Attention sees all words at once, so “dog bites man” and “man bites dog” would look the same. So each word also gets a stamp that says where it stands.',
    look: ['Each row is one place in the sentence.', 'The first columns change quickly, the last ones slowly, like seconds, minutes and hours on a clock.', 'No two rows are the same, and neighbours look alike.'],
    tries: ['Move over the rows and compare the stamps.', 'Look at the chart below: the closer two places are, the more alike their stamps are.'],
    words: [['Position', 'Where a word stands in the sentence.'], ['Sine and cosine', 'Two waves, one shifted against the other.']], use: 'The first transformer used these waves. Newer models use related tricks, such as turning the numbers (RoPE).',
  },
  {
    slug: 'transformer', name: 'Transformer architecture', group: 'words', line: 'Attention mixes the words, the next layer thinks, and this repeats.', also: 'encoder decoder gpt bert feed forward layer norm residual llm masked attention',
    idea: 'A sentence goes through the same kind of block many times. In every block the words first talk to each other, then each word thinks for itself.',
    look: ['Words become numbers, and get a stamp for their place.', 'The left side reads the whole input at once. The right side writes one word at a time.', 'The writing side may only look at words that are already written.', 'Each new word goes back in, and the round starts again.'],
    tries: ['Click on any block to see what it does.', 'Compare the three kinds: translator, reader (BERT) and writer (GPT).'],
    words: [['Encoder', 'The side that reads and understands.'], ['Decoder', 'The side that writes.'], ['Residual path', 'A bypass that keeps the old numbers and adds the new ones.'], ['Masked', 'Future words are covered, so the model cannot cheat.']], use: 'Chatbots, translation, code helpers, and by now also pictures and sound.',
  },
  {
    slug: 'text-generation', name: 'Sentence generation', group: 'words', line: 'Guess the next word, add it, guess again.', also: 'language model next token temperature top k sampling llm n-gram chatgpt',
    idea: 'Your phone suggests the next word while you type. A chatbot does the same, only much better: it writes a whole answer one small piece at a time.',
    look: ['The model gives every word it knows a chance to be next.', 'One word is drawn, like from a bag where likely words have more tickets.', 'The new word joins the text, and the chances are worked out again.'],
    tries: ['Set the temperature to 0 and write three times: always the same text.', 'Set it to 2: surprising, and often nonsense.', 'Click a bar to choose the next word yourself.'],
    words: [['Token', 'One piece of text. Here a whole word, in real models often a part of one.'], ['Temperature', 'Low is careful, high is adventurous.'], ['Top-k', 'Only the best k words may be drawn.']], use: 'Chatbots, email suggestions, writing code.',
  },
]
export const topicBySlug = Object.fromEntries(topics.map(t => [t.slug, t]))
export const familyOf = (t: Topic) => families.find(f => f.id === t.group)!
export const toonOf = (t: Topic) => 401 + topics.indexOf(t)
export const topicMatches = (t: Topic, s: string) => { const q = s.trim().toLowerCase(), f = familyOf(t); return !q || [t.name, t.slug, t.line, t.also ?? '', f.name, f.part, 'ml ai'].join(' ').toLowerCase().includes(q) }
