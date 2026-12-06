export default function ContentCMS({
                                       styles,
                                       header,
                                       errorMessage,
                                       successMessage,
                                       tabs,
                                       children,
                                       pageRef,
                                   }) {
    return (
        <div ref={pageRef} className={styles.cmsPage}>
            {header}

            {errorMessage && (
                <div className={styles.errorMessage} role="alert">
                    {errorMessage}
                </div>
            )}

            {successMessage && (
                <div className={styles.successMessage} role="status">
                    {successMessage}
                </div>
            )}

            {tabs}
            {children}
        </div>
    );
}