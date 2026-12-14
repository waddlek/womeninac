
/* Display approved members from directory.json. */

const content = document.getElementById('directory-content');
const directoryStatus = document.getElementById('directory-status');

// Create an HTML element.
function element(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text) item.textContent = text;
    return item;
}

// Reuse the icons from the legend in community-list.html.
function icon(name) {
    return document.querySelector(
        '[data-icon="' + name + '"] svg'
    ).cloneNode(true);
}

// Check that a URL is a valid web address.
function safeUrl(value, allowRelative = false) {
    if (!value) return '';

    try {
        const url = allowRelative
            ? new URL(value, document.baseURI)
            : new URL(value);

        return ['http:', 'https:'].includes(url.protocol)
            ? url.href : '';
    } catch {
        return '';
    }
}

// Copy an email address to the clipboard.
async function copyEmail(email, notice) {
    try {
        await navigator.clipboard.writeText(email);
        notice.textContent = 'Email copied';
    } catch {
        window.prompt('Copy this email address:', email);
    }
}

// Render one member of the community.
function renderPerson(person) {
    const name = [person.firstName, person.lastName]
        .filter(Boolean).join(' ');

    const member = element('article', 'member');

    // Photograph
    const photoUrl = safeUrl(person.photoUrl, true);

    if (photoUrl) {
        const photo = element('img', 'member-photo');
        photo.src = photoUrl;
        photo.alt = 'Photo of ' + name;
        photo.loading = 'lazy';
        photo.addEventListener('error', () => photo.remove());
        member.append(photo);
    }

    const details = element('div', 'member-details');
    const heading = element('div', 'member-heading');

    // Name and pronouns
    const nameGroup = element('span', 'member-name', name);

    if (person.pronouns) {
        nameGroup.append(' ', element(
            'span', 'member-pronouns',
            '(' + person.pronouns + ')'
        ));
    }

    heading.append(nameGroup);

    // Position and affiliation
    if (person.position) {
        heading.append(element(
            'span', 'member-meta', person.position
        ));
    }

    // Icons
    const links = element('span', 'member-links');
    const notice = element('span', 'copy-status');
    notice.setAttribute('role', 'status');

    // Workplace climate icon
    const answer = String(person.climateAnswer || '')
        .trim().toLowerCase();

    if (/^yes(?:$|[,\s])/.test(answer)) {
        const hand = element('span', 'climate-icon');
        hand.title = 'Comfortable answering workplace climate questions';
        hand.setAttribute('role', 'img');
        hand.setAttribute('aria-label', hand.title);
        hand.append(icon('climate'));
        links.append(hand);
    }

    // Email icon
    if (person.publicEmail) {
        const email = element('button');
        email.type = 'button';
        email.title = 'Copy email address';
        email.setAttribute('aria-label', 'Copy email address for ' + name);
        email.append(icon('email'));

        email.addEventListener('click', () =>
            copyEmail(person.publicEmail, notice)
        );

        links.append(email);
    }

    // Website icon
    const websiteUrl = safeUrl(person.website);

    if (websiteUrl) {
        const website = element('a');
        website.href = websiteUrl;
        website.target = '_blank';
        website.rel = 'noopener noreferrer';
        website.title = 'Visit website';
        website.setAttribute('aria-label', 'Visit website of ' + name);
        website.append(icon('website'));
        links.append(website);
    }

    if (links.childElementCount) {
        heading.append(links, notice);
    }

    details.append(heading);

    // Research interests
    if (person.mathematicalInterests) {
        details.append(element(
            'div', 'member-interests',
            person.mathematicalInterests
        ));
    }

    member.append(details);
    return member;
}

// Load the directory and sort by surname, then first name.
async function loadDirectory() {
    try {
        const response = await fetch('directory.json', {
            cache: 'no-cache'
        });

        if (!response.ok) {
            throw new Error('Directory request failed: ' + response.status);
        }

        const people = await response.json();

        if (!Array.isArray(people)) {
            throw new Error('Expected a JSON array of members');
        }

        people.sort((a, b) =>
            String(a.lastName || '').localeCompare(String(b.lastName || '')) ||
            String(a.firstName || '').localeCompare(String(b.firstName || ''))
        );

        content.replaceChildren();

        for (const person of people) {
            content.append(renderPerson(person));
        }

        directoryStatus.textContent =
            people.length ? '' : 'No published entries yet.';

    } catch (error) {
        directoryStatus.textContent =
            'The directory could not be loaded. Please try again later.';

        console.error(error);
    }
}

loadDirectory();
