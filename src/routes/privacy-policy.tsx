import { createFileRoute } from "@tanstack/react-router";
import { Layout, PageHero, meta } from "@/components/site";
import { img } from "@/lib/images";

export const Route = createFileRoute("/privacy-policy")({
  head: () =>
    meta(
      "Privacy Policy — Mohakin Climbers",
      "Privacy Policy and data protection information for Mohakin Climbers / Mohakin Travel in Nanyuki, Kenya.",
      "/privacy-policy",
    ),
  component: PrivacyPolicy,
});

function PrivacyPolicy() {
  return (
    <Layout>
      <PageHero
        image={img.highlandTrail}
        eyebrow="Legal & Data Protection"
        title="Privacy Policy"
      />
      <article
        id="top"
        className="mx-auto max-w-4xl space-y-10 overflow-x-clip px-4 py-12 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere] sm:px-6 sm:py-20"
      >
        <nav
          aria-label="On-page navigation"
          className="sticky top-17 z-30 w-full max-w-full overflow-hidden rounded-md border border-border bg-card/95 p-3 backdrop-blur lg:top-21"
        >
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground sm:hidden">
            <span>Jump to section</span>
            <span>Swipe &rarr;</span>
          </div>
          <div className="relative">
            <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-1 pr-8">
              {[
                { href: "#privacy-settings", label: "Privacy Settings" },
                { href: "#responsible-party", label: "I. Responsible Party" },
                { href: "#user-rights", label: "II. User Rights" },
                { href: "#data-processing", label: "III. Data Processing" },
                { href: "#server-info", label: "Server Info" },
                { href: "#cookies", label: "Cookies" },
                { href: "#contract-processing", label: "Contract Processing" },
                { href: "#newsletter", label: "Newsletter" },
                { href: "#contact-requests", label: "Contact Requests" },
                { href: "#social-media", label: "Social Media" },
                { href: "#google-services", label: "Google & Third-Party" },
                { href: "#quality-guarantee", label: "Quality Guarantee" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="shrink-0 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-card to-transparent"
            />
          </div>
        </nav>

        <section className="space-y-3">
          <p>
            The protection of your personal data is important to us. We therefore process your data
            exclusively on the basis of the statutory provisions.
          </p>
          <p>
            In our privacy policy, you will learn which data is collected as part of our website,
            what purposes we pursue with it and how you can retain control over your data.
          </p>
          <p>
            If you have any questions regarding your personal data, rights, suggestions or comments,
            you can contact us at any time using the contact options listed in the Legal Notice.
          </p>
        </section>

        <section id="responsible-party" className="scroll-mt-40 space-y-3">
          <h2 className="font-display text-2xl text-foreground">
            I. Information about us as the responsible party
          </h2>
          <p>Responsible provider of this website in the sense of data protection law is:</p>
          <p className="rounded-md border border-border bg-card p-4 text-foreground">
            <strong>Mohakin Travel / Mohakin Climbers</strong>
            <br />
            Comfort Street, Nanyuki, Postal Code 10400, Kenya
            <br />
            Tel: +254 708 120 806
            <br />
            E-mail:{" "}
            <a href="mailto:mohakinclimbers@gmail.com" className="text-accent underline">
              mohakinclimbers@gmail.com
            </a>
            <br />
            Management / data protection officer at the provider is:{" "}
            <strong>Mohammed Muthiri Kinyua</strong>
          </p>
        </section>

        <section id="user-rights" className="scroll-mt-40 space-y-3">
          <h2 className="font-display text-2xl text-foreground">
            II. Rights of users and data subjects
          </h2>
          <p>
            With regard to the data processing described in more detail below, the users and those
            affected have the right
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              For confirmation as to whether data relating to you is being processed, for information
              about the data being processed, for further information about data processing and for
              copies of the data (see also Art. 15 GDPR);
            </li>
            <li>to correct or complete incorrect or incomplete data (see also Art. 16 GDPR);</li>
            <li>
              to immediate deletion of the data concerning you (see also Art. 17 GDPR), or,
              alternatively, if further processing is required in accordance with Art. 17 (3) GDPR,
              to restriction of processing in accordance with Art. 18 GDPR;
            </li>
            <li>
              to receive the data relating to you and provided by you and to transmit this data to
              other providers/responsible parties (cf. also Art. 20 GDPR);
            </li>
            <li>
              to complain to the supervisory authority if you believe that the data concerning you
              is being processed by the provider in violation of data protection regulations (see
              also Art. 77 GDPR).
            </li>
          </ul>
          <p>
            In addition, the provider is obliged to inform all recipients to whom data has been
            disclosed by the provider about any correction or deletion of data or the restriction of
            processing that takes place on the basis of Articles 16, 17 para. 1, 18 DSGVO teach.
            However, this obligation does not exist if this notification is impossible or involves a
            disproportionate effort. Irrespective of this, the user has a right to information about
            these recipients.
          </p>
          <p>
            Users and data subjects also have the right to object to the future processing of data
            concerning them in accordance with Art. 21 GDPR, provided that the data is processed by
            the provider in accordance with Art. 6 (1) lit. f) GDPR. In particular, an objection to
            data processing for the purpose of direct advertising is permissible.
          </p>
        </section>

        <section id="data-processing" className="scroll-mt-40 space-y-4">
          <h2 className="font-display text-2xl text-foreground">
            III. Information on data processing
          </h2>
          <p>
            Your data processed during the use of our website will be deleted or blocked as soon as
            the purpose of the storage no longer applies, the deletion of the data does not conflict
            with any statutory retention obligations and no other information on individual
            processing procedures is provided below.
          </p>

          <h3 id="server-info" className="scroll-mt-40 text-lg font-semibold text-foreground">
            Server information
          </h3>
          <p>
            For technical reasons, in particular to ensure a secure and stable Internet presence,
            data is transmitted by your Internet browser to us or to our web space provider. With
            these so-called server log files, among other things, the type and version of your
            Internet browser, the operating system, the website from which you have accessed our
            website (referrer URL), the website(s) of our website that you visit, the date and time
            of the respective access and the IP address of the Internet connection from which the
            use of our website takes place are collected.
          </p>
          <p>
            The data collected in this way is stored temporarily, but not together with other data
            about you.
          </p>
          <p>
            This storage takes place on the legal basis of Art. 6 para. 1 lit. f) DSGVO. Our
            legitimate interest lies in the improvement, stability, functionality and security of
            our website.
          </p>
          <p>
            The data is deleted again after seven days at the latest, unless further storage is
            required for evidence purposes. Otherwise, the data is exempt from deletion in whole or
            in part until final clarification of an incident.
          </p>

          <h3 id="cookies" className="scroll-mt-40 text-lg font-semibold text-foreground">
            Cookies
          </h3>
          <p className="font-semibold text-foreground">A) SESSION COOKIES/SESSION COOKIES</p>
          <p>
            We use so-called cookies with our Internet presence. Cookies are small text files or
            other storage technologies that are placed and stored on your terminal device by the
            Internet browser you use. Through these cookies, certain information from you, such as
            your browser or location data or your IP address, is processed to an individual extent.
          </p>
          <p>
            This processing makes our website more user-friendly, effective and secure, as the
            processing enables, for example, the reproduction of our website in different languages
            or the offer of a shopping cart function.
          </p>
          <p>
            The legal basis for this processing is Art. 6 para. 1 lit b.) DSGVO, insofar as these
            cookies data are processed for contract initiation or contract execution.
          </p>
          <p>
            If the processing does not serve the purpose of initiating or executing a contract, our
            legitimate interest lies in improving the functionality of our website. In this case,
            the legal basis is Art. 6 para. 1 lit. f) DSGVO.
          </p>
          <p>When you close your internet browser, these session cookies are deleted.</p>

          <p className="font-semibold text-foreground">B) THIRD PARTY COOKIES</p>
          <p>
            Where applicable, cookies from partner companies with which we cooperate for the purposes
            of advertising, analysis or the functionalities of our website are also used with our
            website.
          </p>
          <p>
            Please refer to the following information for details on this, in particular the
            purposes and legal basis of the processing of such third-party cookies.
          </p>

          <p className="font-semibold text-foreground">C) REMOVAL OPTION</p>
          <p>
            You can prevent or restrict the installation of cookies by setting your internet
            browser. Likewise, you can delete already stored cookies at any time. However, the steps
            and measures required for this depend on your specific Internet browser used. If you
            have any questions, please use the help function or documentation of your Internet
            browser or contact its manufacturer or support. In the case of so-called Flash cookies,
            however, processing cannot be prevented via the browser settings. Instead, you must
            change the settings of your Flash player. The steps and measures required for this also
            depend on the specific Flash player you use. If you have any questions, please also use
            the help function or documentation of your Flash player or contact the manufacturer or
            user support.
          </p>
          <p>
            However, if you prevent or restrict the installation of cookies, this may mean that not
            all functions of our website can be fully used.
          </p>

          <h3
            id="contract-processing"
            className="scroll-mt-40 text-lg font-semibold text-foreground"
          >
            Contract processing
          </h3>
          <p>
            The data provided by you for the use of our goods and/or services are processed by us
            for the purpose of contract execution and are necessary to this extent. Conclusion and
            execution of the contract are not possible without the provision of your data.
          </p>
          <p>The legal basis for the processing is Art. 6 para. 1 lit. b) DSGVO.</p>
          <p>
            We delete the data with complete contract execution, but must observe the retention
            periods under tax and commercial law.
          </p>
          <p>
            In the context of contract processing, we pass on your data to the transport company
            commissioned with the delivery of goods or to the financial service provider, insofar as
            the transfer is necessary for the delivery of goods or for payment purposes.
          </p>
          <p>The legal basis for the transfer of data is then Art. 6 para. 1 lit. b) DSGVO.</p>

          <h3 id="newsletter" className="scroll-mt-40 text-lg font-semibold text-foreground">
            Newsletter
          </h3>
          <p>
            If you register for our free newsletter, the data requested from you, i.e. your e-mail
            address and – optionally – your name and address will be transmitted to us. At the same
            time, we save the IP address of the Internet connection from which you access our
            website as well as the date and time of your registration. As part of the further
            registration process, we will obtain your consent to the sending of the newsletter,
            describe the content specifically and refer you to this data protection declaration. We
            use the data collected in this way exclusively for sending the newsletter – it is
            therefore in particular not passed on to third parties.
          </p>
          <p>The legal basis for this is Art. 6 (1) (a) GDPR.</p>
          <p>
            You can revoke your consent to the newsletter dispatch at any time with effect for the
            future in accordance with Art. 7 Para. 3 DSGVO. All you have to do is inform us of your
            revocation or click on the unsubscribe link contained in every newsletter.
          </p>
          <p>
            You can cancel your subscription to the newsletter at any time. Please send your
            cancellation to the following email address:{" "}
            <a href="mailto:mohakinclimbers@gmail.com" className="text-accent underline">
              mohakinclimbers@gmail.com
            </a>
            . We will then immediately delete your data in connection with the newsletter dispatch.
          </p>

          <h3 id="contact-requests" className="scroll-mt-40 text-lg font-semibold text-foreground">
            Contact requests / contact possibility
          </h3>
          <p>
            If you contact us via contact form or e-mail, the data you provide will be used to
            process your request. The provision of the data is necessary for processing and
            answering your request – without their provision, we can not answer your request or at
            best limited.
          </p>
          <p>The legal basis for this processing is Art. 6 para. 1 lit. b) DSGVO.</p>
          <p>
            Your data will be deleted if your request has been answered conclusively and the
            deletion does not conflict with any legal obligations to retain data, such as in the case
            of any subsequent contract processing.
          </p>

          <h3 id="social-media" className="scroll-mt-40 text-lg font-semibold text-foreground">
            YouTube
          </h3>
          <p>
            We maintain an online presence on YouTube to present our company and our services and to
            communicate with customers/prospects. YouTube is a service of Google Ireland Limited,
            Gordon House, Barrow Street, Dublin 4, Ireland, a subsidiary of Google LLC, 1600
            Amphitheater Parkway, Mountain View, CA 94043 USA.
          </p>
          <p>
            In this respect, we would like to point out that it is possible for user data to be
            processed outside the European Union, in particular in the USA. This can result in
            increased risks for users in that, for example, later access to user data can be made
            more difficult. We also have no access to this user data. The access possibility lies
            exclusively with YouTube.
          </p>
          <p>
            YouTube&apos;s privacy policy can be found at{" "}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://policies.google.com/privacy
            </a>
          </p>

          <h3 className="text-lg font-semibold text-foreground">Facebook</h3>
          <p>
            We operate a company presence on the Facebook platform to advertise our products and
            services and to communicate with interested parties or customers.
          </p>
          <p>
            We are jointly responsible for this social media platform with Facebook Ireland Ltd., 4
            Grand Canal Square, Grand Canal Harbour, Dublin 2 Ireland.
          </p>
          <p>
            Facebook&apos;s data protection officer can be reached via a contact form:{" "}
            <a
              href="https://www.facebook.com/help/contact/540977946302970"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://www.facebook.com/help/contact/540977946302970
            </a>
          </p>
          <p>
            We have regulated joint responsibility in an agreement regarding the respective
            obligations within the meaning of the GDPR. This agreement, from which the mutual
            obligations arise, is available at the following link:{" "}
            <a
              href="https://www.facebook.com/legal/terms/page_controller_addendum"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://www.facebook.com/legal/terms/page_controller_addendum
            </a>
          </p>
          <p>
            The legal basis for the resulting and subsequently reproduced processing of personal
            data is Article 6 (1) (f) GDPR. Our legitimate interest is in the analysis,
            communication, sales and promotion of our products and services.
          </p>
          <p>
            The legal basis can also be the consent of the user to the platform operator in
            accordance with Article 6 (1) (a) GDPR. The user can revoke their consent to this in
            accordance with Art. 7 Para. 3 GDPR at any time by notifying the platform operator for
            the future.
          </p>
          <p>
            When you visit our online presence on the Facebook platform, Facebook Ireland Ltd. as
            the operator of the platform in the EU, processes user data (e.g. personal information,
            IP address, etc.).
          </p>
          <p>
            This user data is used for statistical information about the use of our company presence
            on Facebook. Facebook Ireland Ltd. uses this data for market research and advertising
            purposes and to create user profiles. Based on these profiles, it is Facebook Ireland
            Ltd. For example, it is possible to advertise users within and outside of Facebook based
            on their interests. If the user is logged into his Facebook account at the time of the
            call, Facebook Ireland Ltd. also link the data to the respective user account.
          </p>
          <p>
            If the user contacts us via Facebook, the user&apos;s personal data entered on this
            occasion will be used to process the request. The user&apos;s data will be deleted by us
            if the user&apos;s request has been finally answered and there are no legal storage
            obligations, such as in the case of subsequent contract processing.
          </p>
          <p>To process the data, Facebook Ireland Ltd. cookies may also be set.</p>
          <p>
            If the user does not agree to this processing, it is possible to prevent the
            installation of cookies by setting the browser accordingly. Cookies that have already
            been saved can also be deleted at any time. The settings for this depend on the
            respective browser. In the case of Flash cookies, the processing cannot be prevented via
            the browser settings, but by the corresponding setting of the Flash player. If the user
            prevents or restricts the installation of cookies, this may result in not all Facebook
            functions being fully usable.
          </p>
          <p>
            More information about the processing activities, their prevention and the deletion of
            the data processed by Facebook can be found in Facebook&apos;s data policy:{" "}
            <a
              href="https://www.facebook.com/privacy/explanation"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://www.facebook.com/privacy/explanation
            </a>
          </p>
          <p>
            It cannot be ruled out that the processing by Facebook Ireland Ltd. also via Facebook
            Inc., 1601 Willow Road, Menlo Park, California 94025 in the USA.
          </p>

          <h3 className="text-lg font-semibold text-foreground">Instagram</h3>
          <p>
            We operate a company presence on the Instagram platform to advertise our products and
            services and to communicate with interested parties or customers.
          </p>
          <p>
            We are jointly responsible for this social media platform with Facebook Ireland Ltd., 4
            Grand Canal Square, Grand Canal Harbour, Dublin 2 Ireland.
          </p>
          <p>
            Instagram&apos;s data protection officer can be reached via a contact form:{" "}
            <a
              href="https://www.facebook.com/help/contact/540977946302970"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://www.facebook.com/help/contact/540977946302970
            </a>
          </p>
          <p>
            We have regulated joint responsibility in an agreement regarding the respective
            obligations within the meaning of the GDPR. This agreement, from which the mutual
            obligations arise, is available at the following link:{" "}
            <a
              href="https://www.facebook.com/legal/terms/page_controller_addendum"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://www.facebook.com/legal/terms/page_controller_addendum
            </a>
          </p>
          <p>
            The legal basis for the resulting and subsequently reproduced processing of personal
            data is Article 6 (1) (f) GDPR. Our legitimate interest is in the analysis,
            communication, sales and promotion of our products and services.
          </p>
          <p>
            The legal basis can also be the consent of the user to the platform operator in
            accordance with Article 6 (1) (a) GDPR. The user can revoke their consent to this in
            accordance with Art. 7 Para. 3 GDPR at any time by notifying the platform operator for
            the future.
          </p>
          <p>
            When you visit our online presence on the Instagram platform, Facebook Ireland Ltd. as
            the operator of the platform in the EU, processes user data (e.g. personal information,
            IP address, etc.).
          </p>
          <p>
            This user data is used for statistical information about the use of our company presence
            on Instagram. Facebook Ireland Ltd. uses this data for market research and advertising
            purposes and to create user profiles. Based on these profiles, it is Facebook Ireland
            Ltd. For example, it is possible to advertise users within and outside of Instagram based
            on their interests. If the user is logged into his Instagram account at the time of the
            call, Facebook Ireland Ltd. also link the data to the respective user account.
          </p>
          <p>
            If the user contacts Instagram, the user&apos;s personal data entered on this occasion
            will be used to process the request. The user&apos;s data will be deleted by us if the
            user&apos;s request has been finally answered and there are no legal storage obligations,
            such as in the case of subsequent contract processing.
          </p>
          <p>To process the data, Facebook Ireland Ltd. cookies may also be set.</p>
          <p>
            If the user does not agree to this processing, it is possible to prevent the
            installation of cookies by setting the browser accordingly. Cookies that have already
            been saved can also be deleted at any time. The settings for this depend on the
            respective browser. In the case of Flash cookies, the processing cannot be prevented via
            the browser settings, but by the corresponding setting of the Flash player. If the user
            prevents or restricts the installation of cookies, this may result in not all Facebook
            functions being fully usable.
          </p>
          <p>
            More information about the processing activities, their prevention and the deletion of
            the data processed by Instagram can be found in Instagram&apos;s data policy:{" "}
            <a
              href="https://help.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://help.instagram.com/
            </a>
          </p>
          <p>
            It cannot be ruled out that the processing by Facebook Ireland Ltd. also via Facebook
            Inc., 1601 Willow Road, Menlo Park, California 94025 in the USA.
          </p>

          <h3 className="text-lg font-semibold text-foreground">
            Linking social media via graphic or text link
          </h3>
          <p>
            We also promote presences on the social networks listed below on our website. The
            integration takes place via a linked graphic of the respective network. The use of this
            linked graphic prevents the automatic establishment of a connection to the respective
            server of the social network when a website with a social media advertisement is called
            up in order to display a graphic of the respective network itself. Only by clicking on
            the corresponding graphic is the user redirected to the service of the respective social
            network.
          </p>
          <p>
            After the user has been forwarded, information about the user is collected by the
            respective network. It cannot be ruled out here that processing of the data collected in
            this way takes place in the USA.
          </p>
          <p>
            This is initially data such as IP address, date, time and page visited. If the user is
            logged into his user account of the respective network during this time, the network
            operator may be able to assign the collected information of the specific visit of the
            user to the personal account of the user. If the user interacts via a &ldquo;Share&rdquo;
            button of the respective network, this information can be stored in the user&apos;s
            personal user account and may be published. If the user wants to prevent the collected
            information from being directly assigned to his user account, he must log out before
            clicking on the graphic. Moreover, there is the possibility to configure the respective
            user account accordingly.
          </p>
          <p>Folgende soziale Netzwerke werden in unsere Seite durch Verlinkung eingebunden:</p>
          <p>
            <strong>FACEBOOK</strong>
            <br />
            Facebook Ireland Limited, 4 Grand Canal Square, Dublin 2, Ireland, ein
            Tochterunternehmen der Facebook Inc., 1601 S. California Ave., Palo Alto, CA 94304, USA.
            <br />
            Datenschutzerklärung:{" "}
            <a
              href="https://www.facebook.com/policy.php"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://www.facebook.com/policy.php
            </a>
          </p>
          <p>
            <strong>INSTAGRAM</strong>
            <br />
            Facebook Ireland Limited, 4 Grand Canal Square, Dublin 2, Ireland, ein
            Tochterunternehmen der Facebook Inc., 1601 S. California Ave., Palo Alto, CA 94304, USA.
            <br />
            Datenschutzerklärung:{" "}
            <a
              href="https://help.instagram.com/519522125107875"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://help.instagram.com/519522125107875
            </a>
          </p>

          <h3 id="google-services" className="scroll-mt-40 text-lg font-semibold text-foreground">
            Google Analytics
          </h3>
          <p>
            We use Google Analytics on our website. This is a web analysis service provided by
            Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland, hereinafter
            referred to as &ldquo;Google&rdquo;.
          </p>
          <p>
            The Google Analytics service is used to analyze the usage behavior of our website. The
            legal basis is Article 6 Paragraph 1 Letter f) GDPR. Our legitimate interest lies in the
            analysis, optimization and economic operation of our website.
          </p>
          <p>
            Usage and user-related information, such as IP address, location, time or frequency of
            visits to our website is transmitted to a Google server in the USA and stored there.
            However, we use Google Analytics with the so-called anonymization function. With this
            function, Google already shortens the IP address within the EU or the EEA.
          </p>
          <p>
            The data collected in this way is in turn used by Google to provide us with an
            evaluation of the visit to our website and the usage activities there. This data can also
            be used to provide other services related to the use of our website and the use of the
            Internet.
          </p>
          <p>
            Google states that it does not associate your IP address with other data. In addition,
            Google provides further data protection information at{" "}
            <a
              href="https://www.google.com/intl/de/policies/privacy/partners"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://www.google.com/intl/de/policies/privacy/partners
            </a>
            , e.g. also on the possibilities of preventing the use of data.
          </p>
          <p>
            In addition, Google offers under{" "}
            <a
              href="https://tools.google.com/dlpage/gaoptout?hl=en"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://tools.google.com/dlpage/gaoptout?hl=en
            </a>{" "}
            a so-called deactivation add-on along with further information on this. This add-on can
            be installed with the most common Internet browsers and offers you further control over
            the data that Google collects when you visit our website. The add-on informs the Google
            Analytics JavaScript (ga.js) that information about the visit to our website should not
            be transmitted to Google Analytics. However, this does not prevent information from
            being transmitted to us or to other web analysis services. You can of course also find
            out whether and which other web analysis services we use in this data protection
            declaration.
          </p>

          <h3 className="text-lg font-semibold text-foreground">Google-Maps</h3>
          <p>
            We use Google Maps on our website to show our location and to create directions. This is
            a service provided by Google Ireland Limited, Gordon House, Barrow Street, Dublin 4,
            Ireland, hereinafter referred to as &ldquo;Google&rdquo;.
          </p>
          <p>
            In order to enable the display of certain fonts on our website, a connection to the
            Google server in the USA is established when our website is accessed.
          </p>
          <p>
            If you call up the Google Maps component integrated into our website, Google will store
            a cookie on your device via your Internet browser. Your user settings and data are
            processed in order to display our location and create a route description. We cannot
            rule out that Google uses servers in the USA.
          </p>
          <p>
            The legal basis is Article 6 Paragraph 1 Letter f) GDPR. Our legitimate interest lies in
            optimizing the functionality of our website.
          </p>
          <p>
            Through the connection to Google established in this way, Google can determine from
            which website your request was sent and to which IP address the directions are to be
            sent.
          </p>
          <p>
            If you do not agree to this processing, you have the option of preventing the
            installation of cookies by making the appropriate settings in your Internet browser. You
            can find details on this under &ldquo;Cookies&rdquo; above.
          </p>
          <p>
            In addition, Google Maps and the information obtained via Google Maps are used in
            accordance with the{" "}
            <a
              href="http://www.google.com/accounts/TOS"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              Google Terms of Use
            </a>{" "}
            (
            <a
              href="https://policies.google.com/terms?"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://policies.google.com/terms?
            </a>
            ).
          </p>
          <p>
            In addition, Google offers further information under{" "}
            <a
              href="https://adssettings.google.com/authenticated"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://adssettings.google.com/authenticated
            </a>{" "}
            and{" "}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://policies.google.com/privacy
            </a>
            .
          </p>

          <h3 className="text-lg font-semibold text-foreground">Google reCAPTCHA</h3>
          <p>
            We use Google reCAPTCHA on our website to check and avoid interactions on our website
            through automated access, e.g. through so-called bots. This is a service provided by
            Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland, hereinafter
            referred to as &ldquo;Google&rdquo;.
          </p>
          <p>
            This service enables Google to determine from which website a request is being sent and
            from which IP address you are using the so-called reCAPTCHA input box. In addition to
            your IP address, Google may also collect other information that is necessary to offer
            and guarantee this service.
          </p>
          <p>
            The legal basis is Article 6 Paragraph 1 Letter f) GDPR. Our legitimate interest lies in
            the security of our website and in preventing unwanted, automated access in the form of
            spam or similar.
          </p>
          <p>
            Google offers further information on the general handling of your user data under{" "}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://policies.google.com/privacy
            </a>
            .
          </p>

          <h3 className="text-lg font-semibold text-foreground">Real Cookie Banner</h3>
          <p>
            To manage the cookies and similar technologies used (tracking pixels, web beacons, etc.)
            and related consents, we use the consent tool &ldquo;Real Cookie Banner&rdquo;. Details
            on how &ldquo;Real Cookie Banner&rdquo; works can be found at{" "}
            <a
              href="https://devowl.io/rcb/data-processing/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://devowl.io/rcb/data-processing/
            </a>
            .
          </p>
          <p>
            The legal bases for the processing of personal data in this context are Art. 6 (1) lit.
            c GDPR and Art. 6 (1) lit. f GDPR. Our legitimate interest is the management of the
            cookies and similar technologies used and the related consents.
          </p>
          <p>
            The provision of personal data is neither contractually required nor necessary for the
            conclusion of a contract. You are not obliged to provide the personal data. If you do
            not provide the personal data, we will not be able to manage your consents.
          </p>

          <h3 className="text-lg font-semibold text-foreground">FontAwesome</h3>
          <p>
            In order to be able to display fonts and visual elements of our website, we use external
            fonts from FontAwesome. FontAwesome is a service of Fonticons Inc., 6 Porter Road,
            Apartment 3R, Cambridge, MA 02140, USA, hereinafter referred to as
            &ldquo;FontAwesome&rdquo;.
          </p>
          <p>
            When you visit our website, a connection to the FontAwesome server in the USA is
            established in order to enable and update the display of fonts and visual elements.
          </p>
          <p>
            The legal basis is Article 6 Paragraph 1 Letter f) GDPR. Our legitimate interest lies in
            the optimization and economic operation of our website.
          </p>
          <p>
            By connecting to the FontAwesome server when you visit our website, FontAwesome can
            determine from which website your request was sent and to which IP address the display
            of the font is to be sent.
          </p>
          <p>
            FontAwesome offers further information, in particular on the possibilities of preventing
            the use of data, at{" "}
            <a
              href="https://fontawesome.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://fontawesome.com/privacy
            </a>
            .
          </p>

          <h3 className="text-lg font-semibold text-foreground">
            Google AdWords with conversion tracking
          </h3>
          <p>
            On our website we use the advertising component Google AdWords and the so-called
            conversion tracking. This is a service provided by Google Ireland Limited, Gordon House,
            Barrow Street, Dublin 4, Ireland, hereinafter referred to as &ldquo;Google&rdquo;.
          </p>
          <p>
            We use conversion tracking for targeted advertising of our offer. The legal basis is
            Article 6 Paragraph 1 Letter f) GDPR. Our legitimate interest lies in the analysis,
            optimization and economic operation of our website.
          </p>
          <p>
            If you click on an ad placed by Google, the conversion tracking we use will store a
            cookie on your device. These so-called conversion cookies lose their validity after 30
            days and are not used to identify you personally.
          </p>
          <p>
            If the cookie is still valid and you visit a specific page on our website, both we and
            Google can evaluate that you clicked on one of our ads placed by Google and that you
            were then redirected to our website.
          </p>
          <p>
            With the information obtained in this way, Google creates statistics for us about the
            visit to our website. This also gives us information about the number of users who
            clicked on our ad(s) and about the pages of our website that were subsequently accessed.
            However, neither we nor third parties who also use Google AdWords are able to identify
            you in this way.
          </p>
          <p>
            You can also prevent or restrict the installation of cookies by making the appropriate
            settings in your Internet browser. At the same time, you can delete cookies that have
            already been saved at any time. However, the steps and measures required for this
            depend on the specific Internet browser you are using. If you have any questions, please
            use the help function or documentation of your Internet browser or contact its
            manufacturer or support.
          </p>
          <p>
            Furthermore, Google also offers further information on this topic and in particular on
            the possibilities of preventing the use of data under{" "}
            <a
              href="https://services.google.com/sitestats/de.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://services.google.com/sitestats/de.html
            </a>
            ,{" "}
            <a
              href="https://www.google.com/policies/technologies/ads/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              https://www.google.com/policies/technologies/ads/
            </a>
            , and{" "}
            <a
              href="http://www.google.de/policies/privacy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              http://www.google.de/policies/privacy/
            </a>
            .
          </p>

          <h3 className="text-lg font-semibold text-foreground">
            CDN – Content Delivery Networks (e.g. Google Web Fonts)
          </h3>
          <p>
            We use various web fonts on our website. These are made available by various providers
            and delivered via a content delivery network. These are, for example, Google Web Fonts,
            Adobe Typekit, etc. When you visit our site, your browser will download the required
            file to your browser cache. This is necessary so that your browser can also display our
            texts in a visually improved way. If your browser does not support this function, a
            standard font will be used by your computer for display. You can prevent this by
            preventing JavaScript from loading in your browser. If you deactivate it, however, the
            full functionality of our website will no longer be available.
          </p>
        </section>

        <section id="quality-guarantee" className="scroll-mt-40 space-y-3">
          <h2 className="font-display text-2xl text-foreground">Quality Guarantee</h2>
          <p>Mohakine Travel clients can expect the following guarantees to ensure proper service:</p>
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              Your guide will introduce himself and your driver, and cover the laid out tour/safari
              itinerary in advance.
            </li>
            <li>
              We will double-check that all gear and supplies are prepared for your custom
              tour/safari.
            </li>
            <li>
              During the tour/safari, we will ensure that your needs are met and you are well cared
              for.
            </li>
            <li>
              We will address any issues that arise out of our control, to give our clients the
              smoothest and most enjoyable adventure possible.
            </li>
            <li>We will ensure the drivers/sub contractors are on time and presentable.</li>
            <li>We will give information about surrounding areas and points of interest.</li>
            <li>Each day, we set time aside to let our clients know what is happening for that day.</li>
            <li>
              At the end of your tour/safari, we will ask for your feedback to ensure the quality of
              our service.
            </li>
          </ul>
        </section>
      </article>
    </Layout>
  );
}
